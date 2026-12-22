import { expect, jest, test } from '@jest/globals'
import { RendererWorker } from '@lvce-editor/rpc-registry'
import type { PreviewState } from '../src/parts/PreviewState/PreviewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { updateContent } from '../src/parts/UpdateContent/UpdateContent.ts'
import { createSandboxRpcMock } from '../test-fixtures/CreateSandboxRpcMock.ts'

test('updateContent keeps the document title in preview state', async () => {
  using _rpc = RendererWorker.registerMockRpc({
    'FileSystem.readFile': () => '<title>  My &amp; file </title><h1>Content</h1>',
  })
  const state = { ...createDefaultState(), loadJavaScript: false }
  const nextState = await updateContent(state, '/tmp/title.html')
  expect(nextState.title).toBe('My & file')
  expect(nextState.parsedDom).toHaveLength(2)
  expect(nextState.parsedDom[1]).toMatchObject({ text: 'Content' })
})

test('updateContent should load external script src and execute scripts in order', async () => {
  const fetchMock = jest.fn(async () => {
    return {
      ok: true,
      text: async () => 'globalThis.THREE = { Scene: function Scene() {} }',
    } as Response
  })

  const fetchSpy = jest.spyOn(globalThis, 'fetch').mockImplementation(fetchMock)

  try {
    using rpc = RendererWorker.registerMockRpc({
      'FileSystem.readFile': (uri: string) => {
        if (uri === '/tmp/index.html') {
          return `<script src="https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js"></script><script>new THREE.Scene()</script>`
        }
        throw new Error(`unexpected uri ${uri}`)
      },
    })

    const invocations: readonly unknown[][] = []
    const sandboxRpc = {
      invoke: async (...args: readonly unknown[]): Promise<unknown> => {
        ;(invocations as unknown[]).push(args)
        if (args[0] === 'SandBox.getSerializedDom') {
          return {
            css: [],
            dom: [{ childCount: 0, type: 1 }],
          }
        }
        return undefined
      },
    }

    const state: PreviewState = {
      ...createDefaultState(),
      height: 480,
      sandboxRpc: createSandboxRpcMock(sandboxRpc),
      uid: 7,
      width: 640,
    }

    const result = await updateContent(state, '/tmp/index.html')

    expect(rpc.invocations).toStrictEqual([['FileSystem.readFile', '/tmp/index.html']])
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]).toStrictEqual(['https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js'])
    expect(invocations).toHaveLength(2)
    expect(invocations[0][0]).toBe('SandBox.loadContent')
    expect(invocations[0][1]).toBe(7)
    expect(invocations[0][2]).toBe(640)
    expect(invocations[0][3]).toBe(480)
    expect(invocations[0][4]).toBe(
      '<script src="https://cdn.jsdelivr.net/npm/three@0.152.2/build/three.min.js"></script><script>new THREE.Scene()</script>',
    )
    expect(invocations[0][5]).toStrictEqual(['globalThis.THREE = { Scene: function Scene() {} }', 'new THREE.Scene()'])
    expect(invocations[1]).toStrictEqual(['SandBox.getSerializedDom', 7])
    expect(result.scripts).toStrictEqual(['globalThis.THREE = { Scene: function Scene() {} }', 'new THREE.Scene()'])
  } finally {
    fetchSpy.mockRestore()
  }
})
