import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-css-link-stylesheet-root-after-click'

// Requires the integrated preview view and its iframe or webview runtime.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main, SideBar }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await SideBar.hide()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright has no typed Workspace.setUri
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-css-link-stylesheet-root-after-click.html`
  const cssPath = `${tmpDir}/preview-test-css-link-stylesheet-root-after-click.css`

  const html = `<!DOCTYPE html>
<html>
<head>
  <title>CSS Link Root Stylesheet After Click Test</title>
  <link rel="stylesheet" href="./preview-test-css-link-stylesheet-root-after-click.css">
</head>
<body>
  <div id="target">Inherited from linked root rule</div>
  <button id="playBtn">Play</button>
  <script>
    document.getElementById('playBtn').addEventListener('click', () => {
      document.getElementById('target').textContent = 'Game started';
    })
  </script>
</body>
</html>`

  const css = `:root {
  color: rgb(255, 0, 0);
}`

  await FileSystem.setFiles([
    { content: css, uri: cssPath },
    { content: html, uri: filePath },
  ])
  await Main.openUri(filePath)

  await Preview.open(filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const target = previewArea.locator('#target')
  await expect(target).toBeVisible()
  await expect(target).toHaveText('Inherited from linked root rule')
  await expect(target).toHaveCSS('color', 'rgb(255, 0, 0)')

  const mutationPromise = Command.execute('Preview.waitForMutation', { selector: '#target', timeout: 5000 })
  await Preview.handleClick('1')
  await mutationPromise

  await expect(target).toHaveText('Game started')
  await expect(target).toHaveCSS('color', 'rgb(255, 0, 0)')

  const root = Locator('html')
  await expect(root).not.toHaveCSS('color', 'rgb(255, 0, 0)')
}
