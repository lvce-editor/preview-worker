import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-mutation-observer'

// Requires the integrated preview view and its iframe or webview runtime.
export const skip = 1

export const test: Test = async ({ Command, expect, FileSystem, Locator, SideBar }) => {
  // arrange
  await SideBar.hide()
  const tmpDir = await FileSystem.getTmpDir()
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Workspace.setUri', tmpDir)
  const filePath = `${tmpDir}/preview-test-mutation-${Date.now()}.html`
  const html = `<!DOCTYPE html>
<html>
<head>
  <title>Mutation Observer Test</title>
</head>
<body>
  <div id="content">Original content</div>
  <button id="updateBtn">Update DOM</button>

  <script>
    document.getElementById('updateBtn').addEventListener('click', function() {
      setTimeout(function() {
        document.getElementById('content').textContent = 'Updated content';
      }, 5);
    });
  </script>
</body>
</html>`

  await FileSystem.writeFile(filePath, html)
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Layout.showPreview', filePath)
  const previewArea = Locator('.Viewlet.Preview')
  await expect(previewArea).toBeVisible()
  const contentDiv = previewArea.locator('#content')
  await expect(contentDiv).toBeVisible()
  await expect(contentDiv).toHaveText('Original content')
  const mutationPromise = await Command.execute('Preview.waitForMutation', { selector: '#content', timeout: 5000 })

  // act
  // eslint-disable-next-line e2e/prefer-typed-api -- pinned @lvce-editor/test-with-playwright does not type this fixture call
  await Command.execute('Preview.handleClick', '1')

  // assert
  await mutationPromise
  await expect(contentDiv).toHaveText('Updated content')
}
