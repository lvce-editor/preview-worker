import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const getRuntimeDiagnostics = (state: PreviewState): Promise<unknown> => {
  const { scripts, uid } = state
  if (scripts.length === 0) {
    return Promise.resolve({ entries: [], errorCount: 0 })
  }
  return requireSandboxRpc(state).invoke('SandBox.getRuntimeDiagnostics', uid)
}
