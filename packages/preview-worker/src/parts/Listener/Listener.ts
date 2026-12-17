import * as Assert from '../Assert/Assert.ts'
import * as Id from '../Id/Id.ts'
import * as Logger from '../Logger/Logger.ts'

type ListenerFunction = (...args: readonly unknown[]) => unknown

export const state: Record<number, ListenerFunction | undefined> = Object.create(null)

export const register = <Args extends readonly unknown[], Result>(listener: (...args: Args) => Result): number => {
  const id = Id.create()
  state[id] = listener as ListenerFunction
  return id
}

export const execute = (id: unknown, ...args: readonly unknown[]): unknown => {
  Assert.number(id)
  const listener = state[id as number]
  if (!listener) {
    Logger.warn(`listener with id ${id} not found`)
    return
  }
  return listener(...args)
}

export const unregister = (id: number): void => {
  delete state[id]
}
