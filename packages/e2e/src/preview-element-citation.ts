import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-element-citation'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-element-citation.html`
  await FileSystem.writeFile(
    filePath,
    '<!DOCTYPE html><html><body><cite id="target-citation" title="Example publication">The Preview Guide</cite></body></html>',
  )
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const target = Locator('.Viewlet.Preview').locator('cite#target-citation')
  await expect(target).toHaveCount(1)
  await expect(target).toHaveText('The Preview Guide')
  await expect(target).toHaveAttribute('title', 'Example publication')
}
