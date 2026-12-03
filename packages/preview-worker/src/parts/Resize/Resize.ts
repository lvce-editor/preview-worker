import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const resize = async (state: PreviewState, dimensions: Partial<Pick<PreviewState, 'height' | 'width' | 'x' | 'y'>>): Promise<PreviewState> => {
  const { uid } = state
  const sandboxRpc = requireSandboxRpc(state)
  await sandboxRpc.invoke('SandBox.resize', uid, dimensions)
  return {
    ...state,
    ...dimensions,
  }
}
