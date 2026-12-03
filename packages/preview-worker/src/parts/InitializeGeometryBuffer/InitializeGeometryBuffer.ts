import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { createGeometryBuffer } from '../CreateGeometryBuffer/CreateGeometryBuffer.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const initializeGeometryBuffer = async (state: PreviewState, elementCount: number = 1024): Promise<PreviewState> => {
  const geometryBuffer = createGeometryBuffer(elementCount)
  await requireSandboxRpc(state).invoke('SandBox.setGeometryBuffer', state.uid, geometryBuffer)
  return {
    ...state,
    geometryBuffer,
  }
}
