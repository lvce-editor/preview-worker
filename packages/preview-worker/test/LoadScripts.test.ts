import { expect, test } from '@jest/globals'
import type { PreviewState } from '../src/parts/PreviewState/PreviewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import * as LoadScripts from '../src/parts/LoadScripts/LoadScripts.ts'
import { createSandboxRpcMock } from '../test-fixtures/CreateSandboxRpcMock.ts'

test('loadScripts should load content in sandbox and update dom from serialized result', async () => {
  const invocations: readonly unknown[][] = []
  const serialized = {
    dom: [
      { childCount: 0, type: 1 },
      { childCount: 0, type: 1 },
    ],
  }
  const sandboxRpc = {
    invoke: async (...args: readonly unknown[]): Promise<unknown> => {
      ;(invocations as unknown[]).push(args)
      if (args[0] === 'SandBox.getSerializedDom') {
        return serialized
      }
      return undefined
    },
  }

  const state: PreviewState = {
    ...createDefaultState(),
    errorMessage: 'previous error',
    height: 480,
    parsedDom: [{ childCount: 1, type: 1 }],
    parsedNodesChildNodeCount: 1,
    sandboxRpc: createSandboxRpcMock(sandboxRpc),
    uid: 7,
    width: 640,
  }

  const content = '<div></div>'
  const css = ['body{color:red;}']
  const scripts = ['console.log(1)']
  const result = await LoadScripts.loadScripts(state, content, css, scripts)

  expect(invocations).toStrictEqual([
    ['SandBox.loadContent', 7, 640, 480, content, scripts],
    ['SandBox.getSerializedDom', 7],
  ])
  expect(result.content).toBe(content)
  expect(result.css).toBe(css)
  expect(result.scripts).toBe(scripts)
  expect(result.errorMessage).toBe('')
  expect(result.parsedDom).toBe(serialized.dom)
  expect(result.parsedNodesChildNodeCount).toBe(2)
})

test('loadScripts should preserve parsed and script-created css', async () => {
  const sandboxRpc = {
    invoke: async (method: string): Promise<unknown> => {
      if (method === 'SandBox.getSerializedDom') {
        return {
          css: ['.script-created { color: blue; }'],
          dom: [],
        }
      }
      return undefined
    },
  }
  const state: PreviewState = {
    ...createDefaultState(),
    sandboxRpc: createSandboxRpcMock(sandboxRpc),
  }

  const result = await LoadScripts.loadScripts(
    state,
    '<style>.parsed { color: red; }</style><script></script>',
    ['.parsed { color: red; }'],
    ['document.head.append(document.createElement("style"))'],
  )

  expect(result.css).toStrictEqual(['.script-created { color: blue; }', '.parsed { color: red; }'])
})
