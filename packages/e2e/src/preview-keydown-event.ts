import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-keydown-event'

// Requires the integrated preview view and its iframe or webview runtime.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator }) => {
  // arrange
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-keydown.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Keydown Event Test</title>
</head>
<body>
  <input type="text" id="textInput" placeholder="Type here">
  <p id="output">No key pressed</p>

  <script>
    document.getElementById('textInput').addEventListener('keydown', function(event) {
      const key = event.key || event.code;
      document.getElementById('output').textContent = 'Key pressed: ' + key;
    });
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const input = previewArea.locator('#textInput')
  const output = previewArea.locator('#output')
  await expect(input).toBeVisible()
  await expect(output).toBeVisible()
  await expect(output).toHaveText('No key pressed')

  // act
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Preview.handleKeyDown', '0', 'a', 65)

  // assert
  await expect(output).toHaveText('Key pressed: a')
}
