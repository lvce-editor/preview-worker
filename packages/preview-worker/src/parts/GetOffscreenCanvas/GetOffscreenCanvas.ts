import type { Rpc } from '@lvce-editor/rpc'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PreviewState } from '../PreviewState/PreviewState.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

const callbackRpcs: Record<number, Rpc> = Object.create(null)

export const executeCallback = async (id: number, ...args: readonly unknown[]): Promise<void> => {
  const rpc = callbackRpcs[id]
  await rpc.invokeAndTransfer('SandBox.executeCallback', id, ...args)
}

export const getOffscreenCanvas = async (state: PreviewState, id: number, width: number, height: number): Promise<void> => {
  // TODO possible race condition / conflict if multiple
  // previews create offscreen canvases at the same time
  callbackRpcs[id] = requireSandboxRpc(state)
  await RendererWorker.invoke('OffscreenCanvas.createForPreview', id, width, height)
}
