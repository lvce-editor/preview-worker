import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-tsx-basic-render'

// Skip reason: Requires the integrated preview’s JSX and TSX transformation fixture.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-tsx-basic-${Date.now()}.tsx`
  const tsx = `export const Component = () => <h1 id="tsx-heading">Hello from TSX</h1>`

  await FileSystem.writeFile(filePath, tsx)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const heading = previewArea.locator('#tsx-heading')
  await expect(heading).toBeVisible()
  await expect(heading).toContainText('Hello from TSX')
}
