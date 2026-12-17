import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-header'

export const test: Test = async ({ expect, FileSystem, Locator, Main, Preview, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const filePath = `${tmpDir}/preview-element-header.html`
  await FileSystem.writeFile(filePath, '<!DOCTYPE html><html><body><header id="target-header" role="banner">Preview header</header></body></html>')
  await Main.openUri(filePath)
  await Preview.open(filePath)

  const target = Locator('.Viewlet.Preview').locator('#target-header')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveText('Preview header')
  await expect(target).toHaveAttribute('role', 'banner')
}
