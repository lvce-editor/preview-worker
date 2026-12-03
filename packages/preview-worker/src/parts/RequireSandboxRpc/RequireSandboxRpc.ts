import type { Rpc } from '@lvce-editor/rpc'
import type { PreviewState } from '../PreviewState/PreviewState.ts'

export const requireSandboxRpc = (state: PreviewState): Rpc => {
  const { sandboxRpc } = state
  if (!sandboxRpc) {
    throw new Error('Preview sandbox is unavailable')
  }
  return sandboxRpc
}
