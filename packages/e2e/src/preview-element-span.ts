import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-span'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Preview, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const filePath = `${tmpDir}/preview-element-span.html`
  await FileSystem.writeFile(filePath, '<!DOCTYPE html><html><body><span id="target-span" data-kind="status">Ready</span></body></html>')
  await Main.openUri(filePath)
  await Preview.open(filePath)

  const target = Locator('.Viewlet.Preview').locator('span#target-span')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveText('Ready')
  await expect(target).toHaveAttribute('data-kind', 'status')
}
