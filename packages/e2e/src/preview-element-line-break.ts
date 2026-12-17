import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-line-break'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-element-line-break.html`
  await FileSystem.writeFile(
    filePath,
    '<!DOCTYPE html><html><body><p>First line<br id="target-line-break" class="content-break">Second line</p></body></html>',
  )
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const target = Locator('.Viewlet.Preview').locator('br#target-line-break')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveAttribute('class', 'content-break')
}
