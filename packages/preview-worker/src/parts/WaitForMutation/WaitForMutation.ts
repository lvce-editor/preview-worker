import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import type { PreviewState } from '../PreviewState/PreviewState.ts'
import * as ElementTags from '../ElementTags/ElementTags.ts'
import { getVirtualDomTag } from '../GetVirtualDomTag/GetVirtualDomTag.ts'
import { requireSandboxRpc } from '../RequireSandboxRpc/RequireSandboxRpc.ts'
import * as WaitForClickState from '../WaitForClickState/WaitForClickState.ts'

interface WaitForMutationOptions {
  readonly selector?: string
  readonly timeout?: number
}

const defaultTimeout = 5000
const pollInterval = 16

const hasClass = (className: unknown, expectedClass: string): boolean => {
  if (typeof className !== 'string') {
    return false
  }
  return className.split(' ').includes(expectedClass)
}

const isTagSelector = (selector: string): boolean => {
  const lowerCaseSelector = selector.toLowerCase()
  return (
    (Object.values(ElementTags) as readonly string[]).includes(lowerCaseSelector) || lowerCaseSelector === 'html' || lowerCaseSelector === 'style'
  )
}

const hasMatchingSelector = (dom: readonly VirtualDomNode[], selector: string): boolean => {
  if (selector.startsWith('#')) {
    const id = selector.slice(1)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the serialized DOM arrives over RPC from the sandbox and is not validated
    return dom.some((node) => node && typeof node === 'object' && node.id === id)
  }
  if (selector.startsWith('.')) {
    const className = selector.slice(1)
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the serialized DOM arrives over RPC from the sandbox and is not validated
    return dom.some((node) => node && typeof node === 'object' && hasClass(node.className, className))
  }
  if (isTagSelector(selector)) {
    const tag = getVirtualDomTag(selector.toLowerCase())
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- the serialized DOM arrives over RPC from the sandbox and is not validated
    return dom.some((node) => node && typeof node === 'object' && node.type === tag)
  }
  throw new Error(`Unsupported selector "${selector}". Supported selectors: #id, .class, tag`)
}

const waitForSelector = async (state: PreviewState, selector: string, timeout: number): Promise<void> => {
  const { uid } = state
  const sandboxRpc = requireSandboxRpc(state)
  const start = Date.now()
  while (Date.now() - start <= timeout) {
    const serialized = await sandboxRpc.invoke('SandBox.getSerializedDom', uid)
    const dom = serialized?.dom ?? []
    if (hasMatchingSelector(dom, selector)) {
      return
    }
    await new Promise((resolve) => setTimeout(resolve, pollInterval))
  }
  throw new Error(`Timed out waiting for selector "${selector}" after ${timeout}ms`)
}

export const waitForMutation = async (state: PreviewState, options?: WaitForMutationOptions): Promise<PreviewState> => {
  const selector = options?.selector
  if (selector) {
    const timeout = options.timeout ?? defaultTimeout
    await waitForSelector(state, selector, timeout)
    return state
  }

  const { uid } = state
  const { promise, resolve } = Promise.withResolvers<void>()
  WaitForClickState.register('mutation', uid, resolve)
  await promise
  return state
}
