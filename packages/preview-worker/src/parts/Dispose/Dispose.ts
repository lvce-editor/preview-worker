import { EditorWorker } from '@lvce-editor/rpc-registry'
import * as PreviewStates from '../PreviewStates/PreviewStates.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'

const EditorChange = 1
const rpcId = 9112

export const dispose = async (uid: number): Promise<void> => {
  const { newState: state } = PreviewStates.get(uid)
  PreviewStates.dispose(uid)
  const disposeSandbox = async (): Promise<void> => {
    const sandboxRpc = requireSandboxRpc(state)
    try {
      await sandboxRpc.invoke('SandBox.dispose', uid)
    } finally {
      await sandboxRpc.dispose()
    }
  }
  const disposals = [disposeSandbox()]
  if (PreviewStates.getKeys().length === 0) {
    disposals.push(EditorWorker.invoke('Listener.unregister', EditorChange, rpcId))
  }
  await Promise.all(disposals)
}
