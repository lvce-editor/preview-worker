import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'viewlet.layout-html-preview'

export const test: Test = async ({ Command, Editor, expect, FileSystem, Locator, Main, Workspace }) => {
  const tmpDir = await FileSystem.getTmpDir()
  await Workspace.setUri(tmpDir)
  const first = `${tmpDir}/index # %.html`
  const second = `${tmpDir}/second.html`
  const long = `${tmpDir}/long.html`
  await FileSystem.writeFile(`${tmpDir}/theme.css`, '#message { color: rgb(255, 0, 0); }')
  const paragraphs = Array.from({ length: 100 }, (_, index) => `<p>Preview line ${index}</p>`).join('')
  await FileSystem.writeFile(first, '<link rel="stylesheet" href="./theme.css"><p id="message">hello world</p>')
  await FileSystem.writeFile(second, '<p id="second">second preview</p>')
  await FileSystem.writeFile(long, `${paragraphs}<p id="bottom-marker">bottom of preview</p>`)
  await Main.openUri(first)
  await Command.execute('Layout.showPreview', first)
  const preview = Locator('.SimpleBrowser .Preview')
  await expect(preview).toBeVisible()
  await expect(preview.locator('#message')).toHaveText('hello world')
  await expect(preview.locator('#message')).toHaveCSS('color', 'rgb(255, 0, 0)')
  await expect(Locator('.SimpleBrowser input[name="simple-browser-address"]')).toHaveValue(
    `html-preview:///memfs/${encodeURIComponent(first.slice('memfs://'.length)).replaceAll('%2F', '/')}`,
  )
  await expect(Locator('.Viewlet.Preview')).toHaveCount(1)
  await Command.execute('Layout.showPreview', second)
  await expect(Locator('.SimpleBrowserTab')).toHaveCount(2)
  await expect(preview.locator('#second')).toHaveText('second preview')
  await Command.execute('SimpleBrowser.closeTab', 1)
  await expect(preview.locator('#message')).toHaveText('hello world')
  await Editor.setText('<p id="message">updated preview</p>')
  await expect(preview.locator('#message')).toHaveText('updated preview')
  await Command.execute('SimpleBrowser.reload')
  await expect(preview.locator('#message')).toBeVisible()

  await expect(preview).toHaveCSS('overflow-y', 'auto')

  await Command.execute('Layout.showPreview', long)
  const bottomMarker = preview.locator('#bottom-marker')
  // eslint-disable-next-line @typescript-eslint/no-deprecated -- exercise the preview DOM event bridge under test
  await bottomMarker.hover()
  await expect(bottomMarker).toBeVisible()
}
