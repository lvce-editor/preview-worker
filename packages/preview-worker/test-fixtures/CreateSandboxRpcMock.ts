import type { Rpc } from '@lvce-editor/rpc'

export const createSandboxRpcMock = (overrides: Partial<Rpc>): Rpc => {
  return {
    dispose: async (): Promise<void> => {},
    invoke: async (): Promise<void> => {},
    invokeAndTransfer: async (): Promise<void> => {},
    send: (): void => {},
    ...overrides,
  }
}
