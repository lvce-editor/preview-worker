import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-html-comment-punctuation'

export const test: Test = async ({ Command, expect, FileSystem, Locator, Main }) => {
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-html-comment-punctuation.html`
  const html = `<!DOCTYPE html>
<html>
<body>
  <h1>City in Daylight</h1>
  <!-- Pedestrians use staggered, separate sidewalk bands: the rear pair
       travels above the far lane and the foreground pair above the near
       lane, preventing visual collisions with either car. -->
  <p>Bright daytime city landscape</p>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  await Main.openUri(filePath)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)

  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const targetLocator = previewArea.locator('h1')
  await expect(targetLocator).toContainText('City in Daylight')
  const targetLocator2 = previewArea.locator('p')
  await expect(targetLocator2).toContainText('Bright daytime city landscape')
}
