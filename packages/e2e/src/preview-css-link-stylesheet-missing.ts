import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-css-link-stylesheet-missing'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-css-link-stylesheet-missing.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Missing CSS Link Test</title>
  <link rel="stylesheet" href="./this-file-does-not-exist.css">
</head>
<body>
  <div id="target">Preview should still render</div>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  await Main.openUri(filePath)

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const target = previewArea.locator('#target')
  await expect(target).toBeVisible()
  await expect(target).toHaveCSS('display', 'block')
}
