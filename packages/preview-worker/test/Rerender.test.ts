import { expect, test } from '@jest/globals'
/* eslint-disable jest/no-disabled-tests */
import type { PreviewState } from '../src/parts/PreviewState/PreviewState.ts'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { rerender } from '../src/parts/Rerender/Rerender.ts'
import { createSandboxRpcMock } from '../test-fixtures/CreateSandboxRpcMock.ts'

test('rerender should not ask sandbox for dom when preview has no scripts', async () => {
  const sandboxRpc = {
    invoke: async (): Promise<unknown> => {
      throw new Error('sandbox should not be called')
    },
  }
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: true,
    parsedDom: [{ childCount: 0, type: 1 }],
    parsedNodesChildNodeCount: 1,
    sandboxRpc: createSandboxRpcMock(sandboxRpc),
    scripts: [],
    uid: 42,
  }

  const result = await rerender(state)

  expect(result).toBe(state)
})

test.skip('rerender should return a new state object', async () => {
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: false,
  }
  const result = await rerender(state)

  // Should return a different object reference
  expect(result).not.toBe(state)
})

test.skip('rerender should return a new parsedDom array reference', async () => {
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: false,
    parsedDom: [{ childCount: 0, type: 1 }],
  }
  const result = await rerender(state)

  // parsedDom should be a different array reference
  expect(result.parsedDom).not.toBe(state.parsedDom)
  // But should have the same content
  expect(result.parsedDom).toStrictEqual(state.parsedDom)
})

test.skip('rerender should preserve all state properties', async () => {
  const state: PreviewState = {
    ...createDefaultState(),
    assetDir: '/assets',
    content: '<div>test</div>',
    errorCount: 2,
    errorMessage: 'test error',
    initial: false,
    loadJavaScript: false,
    parsedDom: [
      { childCount: 1, type: 1 },
      { childCount: 0, type: 2 },
    ],
    parsedNodesChildNodeCount: 2,
    platform: 1,
    uid: 123,
    uri: 'file:///test.html',
    warningCount: 3,
  }

  const result = await rerender(state)

  expect(result.assetDir).toBe(state.assetDir)
  expect(result.content).toBe(state.content)
  expect(result.errorCount).toBe(state.errorCount)
  expect(result.errorMessage).toBe(state.errorMessage)
  expect(result.initial).toBe(state.initial)
  expect(result.platform).toBe(state.platform)
  expect(result.uid).toBe(state.uid)
  expect(result.uri).toBe(state.uri)
  expect(result.warningCount).toBe(state.warningCount)
})

test.skip('rerender should handle empty parsedDom', async () => {
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: false,
    parsedDom: [],
  }
  const result = await rerender(state)

  expect(result.parsedDom).not.toBe(state.parsedDom)
  expect(result.parsedDom).toStrictEqual([])
})

test.skip('rerender should create shallow copy of parsedDom elements', async () => {
  const domElement = { childCount: 2, className: 'test', type: 1 }
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: false,
    parsedDom: [domElement],
  }
  const result = await rerender(state)

  // Array reference should be different
  expect(result.parsedDom).not.toBe(state.parsedDom)
  // But the elements themselves are the same objects (shallow copy)
  expect(result.parsedDom[0]).toBe(state.parsedDom[0])
})

test.skip('rerender should fetch potentially updated dom from sandbox when javascript is enabled', async () => {
  const serialized = {
    css: ['body{color:red;}'],
    dom: [{ childCount: 1, type: 1 }],
  }
  const sandboxRpc = {
    invoke: async (): Promise<unknown> => serialized,
  }
  const state: PreviewState = {
    ...createDefaultState(),
    loadJavaScript: true,
    parsedDom: [{ childCount: 0, type: 1 }],
    sandboxRpc: createSandboxRpcMock(sandboxRpc),
    uid: 42,
  }

  const result = await rerender(state)

  expect(result.parsedDom).toBe(serialized.dom)
  expect(result.css).toStrictEqual(serialized.css)
  expect(result.parsedNodesChildNodeCount).toBe(1)
})

test('rerender should preserve linked stylesheet css when sandbox serialization omits it', async () => {
  const serialized = {
    css: ['#overlay.hidden { opacity: 0; }'],
    dom: [{ childCount: 1, type: 1 }],
  }
  const sandboxRpc = {
    invoke: async (): Promise<unknown> => serialized,
  }
  const state: PreviewState = {
    ...createDefaultState(),
    css: ['.app-shell { display: flex; }', '#overlay.hidden { opacity: 0; }'],
    loadExternalStyleSheets: true,
    loadJavaScript: true,
    loadStyleElements: true,
    parsedDom: [{ childCount: 0, type: 1 }],
    sandboxRpc: createSandboxRpcMock(sandboxRpc),
    scripts: ['startBtn.addEventListener("click", () => {})'],
    styleSheets: [
      { href: './style.css', type: 'link' },
      { content: '#overlay.hidden { opacity: 0; }', type: 'style' },
    ],
    uid: 42,
  }

  const result = await rerender(state)

  expect(result.parsedDom).toBe(serialized.dom)
  expect(result.css).toStrictEqual(['#overlay.hidden { opacity: 0; }', '.app-shell { display: flex; }'])
  expect(result.parsedNodesChildNodeCount).toBe(1)
})
