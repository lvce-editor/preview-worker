import { PlainMessagePortRpc } from '@lvce-editor/rpc'
import { RendererWorker, RendererProcess } from '@lvce-editor/rpc-registry'
import * as PreviewStates from '../PreviewStates/PreviewStates.ts'

export const handleMessagePort = async (port: MessagePort, setAsRendererProcess = true): Promise<void> => {
  const rpc = await PlainMessagePortRpc.create({
    commandMap: PreviewStates.createDirectEventCommandMap((uid) => RendererWorker.invoke('Viewlet.requestRender', uid)),
    messagePort: port,
  })
  if (setAsRendererProcess) {
    RendererProcess.set(rpc)
  }
}
