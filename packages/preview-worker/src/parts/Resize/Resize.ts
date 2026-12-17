import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const resize = async (state: PreviewState, dimensions: Partial<Pick<PreviewState, 'height' | 'width' | 'x' | 'y'>>): Promise<PreviewState> => {
  const { uid } = state
  const sandboxRpc = requireSandboxRpc(state)
  await sandboxRpc.invoke('SandBox.resize', uid, dimensions)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry command wrappers, which only pass the captured state; moving to a latest-state API is a separate refactor
    ...state,
    ...dimensions,
  }
}
