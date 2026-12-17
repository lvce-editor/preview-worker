import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-tsx-button-increment'

// Requires the integrated preview view and its iframe or webview runtime.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-tsx-button-${Date.now()}.tsx`
  const tsx = [
    'export const Component = () => {',
    '  const [count, setCount] = React.useState(0)',
    '  return <button id="tsx-counter" onClick={() => setCount(count + 1)}>Count: {count}</button>',
    '}',
  ].join('\n')

  await FileSystem.writeFile(filePath, tsx)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const button = previewArea.locator('#tsx-counter')
  await expect(button).toBeVisible()
  await expect(button).toContainText('Count: 0')

  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Preview.handleClick', '0')

  await expect(button).toContainText('Count: 1')
}
