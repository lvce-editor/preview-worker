import type { PreviewState } from '../PreviewState/PreviewState.ts'
import * as GetParsedNodesChildNodeCount from '../GetParsedNodesChildNodeCount/GetParsedNodesChildNodeCount.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

const getLinkedStyleSheetCss = (state: PreviewState): readonly string[] => {
  const linkedCss: string[] = []
  let cssIndex = 0
  for (const styleSheet of state.styleSheets) {
    if (styleSheet.type === 'style') {
      if (state.loadStyleElements && styleSheet.content) {
        cssIndex++
      }
      continue
    }
    if (!state.loadExternalStyleSheets || !styleSheet.href) {
      continue
    }
    const cssContent = state.css[cssIndex]
    if (!cssContent) {
      continue
    }

    linkedCss.push(cssContent)
    cssIndex++
  }
  return linkedCss
}

export const rerender = async (state: PreviewState): Promise<PreviewState> => {
  const { loadJavaScript, scripts, uid } = state
  if (!loadJavaScript || scripts.length === 0) {
    return state
  }
  const sandboxRpc = requireSandboxRpc(state)
  const serialized = await sandboxRpc.invoke('SandBox.getSerializedDom', uid)
  const parsedDom = serialized.dom
  const css = [...serialized.css]
  for (const linkedCss of getLinkedStyleSheetCss(state)) {
    if (!css.includes(linkedCss)) {
      css.push(linkedCss)
    }
  }
  const parsedNodesChildNodeCount = GetParsedNodesChildNodeCount.getParsedNodesChildNodeCount(parsedDom)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry command wrappers, which only pass the captured state; moving to a latest-state API is a separate refactor
    ...state,
    css,
    parsedDom,
    parsedNodesChildNodeCount,
  }
}
