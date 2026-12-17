type CallbackMap = Record<number, (() => void) | undefined>

const callbacks: Record<string, CallbackMap | undefined> = Object.create(null)

export const register = (type: string, id: number, callback: () => void): void => {
  const map: CallbackMap = callbacks[type] ?? Object.create(null)
  callbacks[type] = map
  map[id] = callback
}
export const has = (type: string, id: number): boolean => {
  const map = callbacks[type]
  return map !== undefined && id in map
}

export const resolve = (type: string, id: number): void => {
  const callback = callbacks[type]?.[id]
  if (!callback) {
    return
  }

  callback()
  delete callbacks[id]
}
