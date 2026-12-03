import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-tsx-error-recovery'

// Skip reason: Requires the integrated preview’s JSX and TSX transformation fixture.
export const skip = 1

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-tsx-error-recovery-${Date.now()}.tsx`
  const invalidTsx = `export const NotComponent = () => <div id="tsx-valid">should not render</div>`
  const validTsx = `export const Component = () => <div id="tsx-valid">rendered after fix</div>`

  await FileSystem.writeFile(filePath, invalidTsx)
  await Main.openUri(filePath)
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const validNode = previewArea.locator('#tsx-valid')
  await expect(validNode).toHaveCount(0)

  await Editor.setText(validTsx)

  await expect(validNode).toBeVisible()
  await expect(validNode).toContainText('rendered after fix')
}
