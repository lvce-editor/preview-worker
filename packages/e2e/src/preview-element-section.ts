import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-section'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-element-section.html`
  await FileSystem.writeFile(
    filePath,
    '<!DOCTYPE html><html><body><section id="target-section" class="preview-section">Section content</section></body></html>',
  )
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const target = Locator('.Viewlet.Preview').locator('section#target-section')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveText('Section content')
  await expect(target).toHaveAttribute('class', 'preview-section')
}
