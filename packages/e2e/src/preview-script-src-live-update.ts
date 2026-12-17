import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'preview-script-src-live-update'

const createScript = (branches: number): string => {
  return `document.getElementById('status').setAttribute('data-branches', '${branches}')`
}

export const test: Test = async ({ Editor, expect, FileSystem, Locator, Main, Preview, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)

  const htmlPath = `${tmpDir}/preview-script-src-live-update.html`
  const scriptPath = `${tmpDir}/preview-script-src-live-update.js`
  const html = `<!DOCTYPE html>
<html>
<body>
  <output id="status" data-branches="0">branches</output>
  <script src="./preview-script-src-live-update.js"></script>
</body>
</html>`
  await FileSystem.setFiles([
    { content: html, uri: htmlPath },
    { content: createScript(127), uri: scriptPath },
  ])
  await Main.openUri(htmlPath)
  await Preview.open(htmlPath)

  const status = Locator('.Viewlet.Preview #status')
  await expect(status).toHaveAttribute('data-branches', '127')

  await Main.openUri(scriptPath)
  for (let branches = 128; branches < 148; branches++) {
    await Editor.setText(createScript(branches))
  }
  await Editor.setText(createScript(1023))

  await expect(status).toHaveAttribute('data-branches', '1023')
}
