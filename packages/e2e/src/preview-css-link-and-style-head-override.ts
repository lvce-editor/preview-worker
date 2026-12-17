import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-css-link-and-style-head-override'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-css-link-and-style-head-override.html`
  const cssPath = `${tmpDir}/preview-test-css-link-and-style-head-override.css`

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>CSS Link Overridden by Style Test</title>
  <link rel="stylesheet" href="./preview-test-css-link-and-style-head-override.css">
  <style>
    #target {
      color: rgb(0, 0, 255);
    }
  </style>
</head>
<body>
  <div id="target">Link stylesheet overridden by style element</div>
</body>
</html>`

  const css = `#target {
  color: rgb(255, 0, 0);
}`

  await FileSystem.setFiles([
    { content: css, uri: cssPath },
    { content: html, uri: filePath },
  ])
  await Main.openUri(filePath)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const target = previewArea.locator('#target')
  await expect(target).toBeVisible()
  await expect(target).toHaveCSS('color', 'rgb(0, 0, 255)')
}
