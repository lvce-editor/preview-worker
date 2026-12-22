import { expect, jest, test } from '@jest/globals'
import { createDefaultState } from '../src/parts/CreateDefaultState/CreateDefaultState.ts'
import { getRuntimeDiagnostics } from '../src/parts/GetRuntimeDiagnostics/GetRuntimeDiagnostics.ts'
import { getTitle } from '../src/parts/GetTitle/GetTitle.ts'
import { createSandboxRpcMock } from '../test-fixtures/CreateSandboxRpcMock.ts'

test('gets runtime diagnostics from the preview sandbox', async () => {
  const diagnostics = {
    entries: [
      {
        level: 'error',
        message: 'addPipe is not defined',
        type: 'exception',
      },
    ],
    errorCount: 1,
  }
  const invoke = jest.fn(async (..._args: readonly unknown[]) => diagnostics)
  const state = {
    ...createDefaultState(),
    sandboxRpc: createSandboxRpcMock({ invoke }),
    scripts: ['console.log("ready")'],
    uid: 17,
  }

  await expect(getRuntimeDiagnostics(state)).resolves.toBe(diagnostics)
  expect(invoke).toHaveBeenCalledWith('SandBox.getRuntimeDiagnostics', 17)
})

test('returns empty diagnostics when the preview has no scripts', async () => {
  const invoke = jest.fn(async () => {})
  const state = {
    ...createDefaultState(),
    sandboxRpc: createSandboxRpcMock({ invoke }),
    uid: 18,
  }

  await expect(getRuntimeDiagnostics(state)).resolves.toStrictEqual({
    entries: [],
    errorCount: 0,
  })
  expect(invoke).not.toHaveBeenCalled()
})

test('gets the parsed document title', () => {
  const state = {
    ...createDefaultState(),
    title: 'my favorite file',
  }

  expect(getTitle(state)).toBe('my favorite file')
})
