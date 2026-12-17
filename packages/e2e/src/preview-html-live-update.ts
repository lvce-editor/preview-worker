import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-html-live-update'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const uniqueId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
  const messageId = `html-message-${uniqueId}`
  const filePath = `${tmpDir}/preview-test-html-live-update-${uniqueId}.html`
  const initialHtml = `<!DOCTYPE html>
<html>
<body>
  <p id="${messageId}">Before update</p>
</body>
</html>`
  const updatedHtml = `<!DOCTYPE html>
<html>
<body>
  <p id="${messageId}">After update</p>
</body>
</html>`

  await FileSystem.writeFile(filePath, initialHtml)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const message = previewArea.locator(`#${messageId}`)
  await expect(message).toBeVisible()
  await expect(message).toContainText('Before update')

  await Editor.setText(updatedHtml)

  await expect(message).toContainText('After update')
}
