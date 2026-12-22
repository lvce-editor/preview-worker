import { RendererWorker } from '@lvce-editor/rpc-registry'
import { resolveStylesheetUri } from '../ResolveStylesheetUri/ResolveStylesheetUri.ts'

const loadStylesheet = async (stylesheetUri: string): Promise<string | undefined> => {
  try {
    return await RendererWorker.readFile(stylesheetUri)
  } catch (error) {
    console.error(error)
    // Ignore missing or unreadable stylesheets so preview still renders
    return undefined
  }
}

export const loadLinkedStylesheets = async (documentUri: string, hrefs: readonly string[]): Promise<readonly string[]> => {
  const stylesheetUris = hrefs.map((href) => resolveStylesheetUri(documentUri, href)).filter((uri) => uri !== '')
  const contents = await Promise.all(stylesheetUris.map((stylesheetUri) => loadStylesheet(stylesheetUri)))
  return contents.filter((content) => content !== undefined)
}
