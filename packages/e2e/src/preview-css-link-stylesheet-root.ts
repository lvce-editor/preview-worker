import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-css-link-stylesheet-root'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, SideBar }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await SideBar.hide()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-css-link-stylesheet-root.html`
  const cssPath = `${tmpDir}/preview-test-css-link-stylesheet-root.css`

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>CSS Link Root Selector Test</title>
  <link rel="stylesheet" href="./preview-test-css-link-stylesheet-root.css">
</head>
<body>
  <div id="target">Styled via root custom property</div>
</body>
</html>`

  const css = `:root {
  --page-background: rgb(255, 0, 0);
  --accent-color: rgb(12, 34, 56);
}

html {
  background-color: var(--page-background);
}

#target {
  background-color: var(--page-background);
  color: var(--accent-color);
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
  await expect(target).toHaveCSS('background-color', 'rgb(255, 0, 0)')
  await expect(target).toHaveCSS('color', 'rgb(12, 34, 56)')
}
