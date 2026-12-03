import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const callAndUpdate = async (state: PreviewState, method: string, ...args: readonly unknown[]): Promise<PreviewState> => {
  const { uid } = state
  const sandboxRpc = requireSandboxRpc(state)
  await sandboxRpc.invoke(method, uid, ...args)
  return state
}
