import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-tsx-live-update'

// Skip reason: Requires the integrated preview’s JSX and TSX transformation fixture.
export const skip = 1

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-tsx-update-${Date.now()}.tsx`
  const initialTsx = `export const Component = () => <p id="tsx-message">Before update</p>`
  const updatedTsx = `export const Component = () => <p id="tsx-message">After update</p>`

  await FileSystem.writeFile(filePath, initialTsx)
  await Main.openUri(filePath)
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const message = previewArea.locator('#tsx-message')
  await expect(message).toBeVisible()
  await expect(message).toContainText('Before update')

  await Editor.setText(updatedTsx)

  await expect(message).toContainText('After update')
}
