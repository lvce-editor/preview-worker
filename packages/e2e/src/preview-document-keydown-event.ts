import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-document-keydown-event'

export const test: Test = async ({ expect, FileSystem, Locator, Preview, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const filePath = `${tmpDir}/preview-document-keydown-event.html`
  const html = `<!doctype html>
<html>
<body>
  <canvas id="game" width="360" height="600"></canvas>
  <p id="status">Ready</p>
  <script>
    document.addEventListener('keydown', (event) => {
      if (event.code === 'Space') {
        event.preventDefault()
        document.getElementById('status').textContent = 'Flying'
      }
    })
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  await Preview.open(filePath)

  const previewArea = Locator('.Viewlet.Preview')
  const canvas = previewArea.locator('#game')
  const status = previewArea.locator('#status')
  await expect(canvas).toBeVisible()
  await expect(status).toHaveText('Ready')

  await Preview.handleKeyDown('', ' ', 'Space')

  await expect(status).toHaveText('Flying')
}
