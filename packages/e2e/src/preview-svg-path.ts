import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-svg-path'
// Skip reason: the test requires SVG rendering in the integrated preview fixture.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)

  const filePath = `${tmpDir}/preview-test-svg-path.html`
  const html = `<!DOCTYPE html>
<html>
<body>
  <svg width="140" height="100" viewBox="0 0 140 100">
    <path id="target-path" d="M10 80 Q 70 10 130 80" stroke="rgb(0, 0, 0)" stroke-width="4" fill="none"></path>
  </svg>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()

  const target = previewArea.locator('#target-path')
  await expect(target).toBeVisible()
  await expect(target).toHaveJSProperty('tagName', 'path')
  await expect(target).toHaveAttribute('d', 'M10 80 Q 70 10 130 80')
  await expect(target).toHaveAttribute('fill', 'none')
}
