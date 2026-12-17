import type { PreviewState } from '../PreviewState/PreviewState.ts'
import * as GetParsedNodesChildNodeCount from '../GetParsedNodesChildNodeCount/GetParsedNodesChildNodeCount.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const loadScripts = async (
  state: PreviewState,
  content: string,
  css: PreviewState['css'],
  scripts: PreviewState['scripts'],
): Promise<PreviewState> => {
  const { height, uid, width } = state
  const sandboxRpc = requireSandboxRpc(state)
  await sandboxRpc.invoke('SandBox.loadContent', uid, width, height, content, scripts)
  const serialized = await sandboxRpc.invoke('SandBox.getSerializedDom', uid)
  let finalCss = css
  if (serialized.css?.length > 0) {
    finalCss = [...serialized.css]
  }
  for (const cssContent of css) {
    if (!finalCss.includes(cssContent)) {
      finalCss = [...finalCss, cssContent]
    }
  }
  const finalParsedDom = serialized.dom
  const finalParsedNodesChildNodeCount = GetParsedNodesChildNodeCount.getParsedNodesChildNodeCount(finalParsedDom)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry command wrappers, which only pass the captured state; moving to a latest-state API is a separate refactor
    ...state,
    content,
    css: finalCss,
    errorMessage: '',
    parsedDom: finalParsedDom,
    parsedNodesChildNodeCount: finalParsedNodesChildNodeCount,
    scripts,
  }
}
