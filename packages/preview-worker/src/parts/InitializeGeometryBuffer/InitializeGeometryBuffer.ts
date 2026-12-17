import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { createGeometryBuffer } from '../CreateGeometryBuffer/CreateGeometryBuffer.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

export const initializeGeometryBuffer = async (state: PreviewState, elementCount: number = 1024): Promise<PreviewState> => {
  const geometryBuffer = createGeometryBuffer(elementCount)
  await requireSandboxRpc(state).invoke('SandBox.setGeometryBuffer', state.uid, geometryBuffer)
  return {
    // eslint-disable-next-line virtual-dom/no-stale-state-after-await -- commands run through ViewletRegistry command wrappers, which only pass the captured state; moving to a latest-state API is a separate refactor
    ...state,
    geometryBuffer,
  }
}
