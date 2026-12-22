import { expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PreviewState } from '../src/parts/PreviewState/PreviewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getOffscreenCanvas, executeCallback } from '../src/parts/GetOffscreenCanvas/GetOffscreenCanvas.ts'
import { createSandboxRpcMock } from '../test-fixtures/CreateSandboxRpcMock.ts'

const createState = (invokeAndTransfer = jest.fn(async (..._args: readonly unknown[]) => {})): PreviewState => {
  return {
    ...createDefaultState(),
    sandboxRpc: createSandboxRpcMock({ invokeAndTransfer }),
  }
}

test('getOffscreenCanvas should invoke RendererWorker with correct parameters', async () => {
  using mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': () => {},
  })
  const state = createState()

  await getOffscreenCanvas(state, 0, 0, 0)

  expect(mockRpc.invocations).toStrictEqual([['OffscreenCanvas.createForPreview', 0, 0, 0]])
})

test('getOffscreenCanvas should store callback rpc and execute callback', async () => {
  const invokeAndTransfer = jest.fn(async (..._args: readonly unknown[]) => {})
  const state = createState(invokeAndTransfer)

  using mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': (id: number) => {
      void executeCallback(id, 'arg-1', 'arg-2')
    },
  })

  await getOffscreenCanvas(state, 1, 100, 200)

  expect(mockRpc.invocations).toStrictEqual([['OffscreenCanvas.createForPreview', 1, 100, 200]])
  expect(invokeAndTransfer).toHaveBeenCalledTimes(1)
  expect(invokeAndTransfer).toHaveBeenCalledWith('SandBox.executeCallback', 1, 'arg-1', 'arg-2')
})

test('getOffscreenCanvas should propagate errors from RendererWorker', async () => {
  const testError = new Error('Failed to create OffscreenCanvas')
  const state = createState()
  using mockRpc = RendererWorker.registerMockRpc({
    'OffscreenCanvas.createForPreview': () => {
      throw testError
    },
  })

  await expect(getOffscreenCanvas(state, 2, 0, 0)).rejects.toThrow(testError)
  expect(mockRpc.invocations).toStrictEqual([['OffscreenCanvas.createForPreview', 2, 0, 0]])
})
