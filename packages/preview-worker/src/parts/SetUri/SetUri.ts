import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { updateContent } from '../UpdateContent/UpdateContent.ts'

export const setUri = async (state: PreviewState, uri: string): Promise<PreviewState> => {
  const { content, css, errorMessage, parsedDom, parsedNodesChildNodeCount, scripts, styleSheets } = await updateContent(state, uri)

  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry command wrappers, which only pass the captured state; moving to a latest-state API is a separate refactor
    ...state,
    content,
    css,
    errorMessage,
    parsedDom,
    parsedNodesChildNodeCount,
    scripts,
    styleSheets,
    uri,
  }
}
