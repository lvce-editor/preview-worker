import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-jsx-basic-render'

// Skip reason: Requires the integrated preview’s JSX and TSX transformation fixture.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-jsx-basic-${Date.now()}.jsx`
  const jsx = `export const Component = () => <h1 id="jsx-heading">Hello from JSX</h1>`

  await FileSystem.writeFile(filePath, jsx)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const heading = previewArea.locator('#jsx-heading')
  await expect(heading).toBeVisible()
  await expect(heading).toContainText('Hello from JSX')
}
