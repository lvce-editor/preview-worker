import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-description-list'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-element-description-list.html`
  await FileSystem.writeFile(
    filePath,
    '<!DOCTYPE html><html><body><dl><dt>Worker</dt><dd id="target-description" class="definition">Preview renderer</dd></dl></body></html>',
  )
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const target = Locator('.Viewlet.Preview').locator('dd#target-description')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveText('Preview renderer')
  await expect(target).toHaveAttribute('class', 'definition')
}
