import { expect, test, afterEach, jest } from '@jest/globals'
import * as Listener from '../src/parts/Listener/Listener.ts'

afterEach(() => {
  for (const id in Listener.state) {
    delete Listener.state[id]
  }
})

const emptyListener = (): void => {}
const listener2Unique = (): void => {}

test('register should return a number ID', () => {
  const id = Listener.register(emptyListener)
  expect(typeof id).toBe('number')
  expect(id).toBeGreaterThan(0)
})

const testListener = (): string => {
  return 'test'
}

test('register should store the listener in state', () => {
  const id = Listener.register(testListener)
  expect(Listener.state[id]).toBe(testListener)
})

const testState: {
  calledWith: ReadonlyArray<unknown>
  listener1Called: boolean
  listener2Called: boolean
  receivedArgs: ReadonlyArray<unknown>
} = {
  calledWith: [],
  listener1Called: false,
  listener2Called: false,
  receivedArgs: [],
}
const argsListener = (...args: ReadonlyArray<unknown>): void => {
  testState.calledWith = args
}

test('execute should call the registered listener with arguments', () => {
  testState.calledWith = []
  const id = Listener.register(argsListener)
  Listener.execute(id, 'arg1', 'arg2', 123)
  expect(testState.calledWith).toStrictEqual(['arg1', 'arg2', 123])
})

const resultListener = (): string => {
  return 'test result'
}

test('execute should return the listener return value', () => {
  const id = Listener.register(resultListener)
  const result = Listener.execute(id)
  expect(result).toBe('test result')
})

test('execute should return undefined when listener is not found', () => {
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})
  const result = Listener.execute(99_999)
  expect(result).toBeUndefined()
  expect(warnSpy).toHaveBeenCalledWith('listener with id 99999 not found')
  warnSpy.mockRestore()
})

test('execute should throw when id is not a number', () => {
  expect(() => {
    Listener.execute('not a number')
  }).toThrow('expected value to be of type number')
})

test('unregister should remove the listener from state', () => {
  const id = Listener.register(emptyListener)
  expect(Listener.state[id]).toBe(emptyListener)
  Listener.unregister(id)
  expect(Listener.state[id]).toBeUndefined()
})

const listener1 = (): void => {
  testState.listener1Called = true
}
const listener2 = (): void => {
  testState.listener2Called = true
}

test('multiple listeners should work independently', () => {
  testState.listener1Called = false
  testState.listener2Called = false
  const id1 = Listener.register(listener1)
  const id2 = Listener.register(listener2)
  Listener.execute(id1)
  expect(testState.listener1Called).toBe(true)
  expect(testState.listener2Called).toBe(false)
  Listener.execute(id2)
  expect(testState.listener2Called).toBe(true)
})

const listener1String = (): string => {
  return 'listener1'
}
const listener2String = (): string => {
  return 'listener2'
}

test('unregister should not affect other listeners', () => {
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {})
  const id1 = Listener.register(listener1String)
  const id2 = Listener.register(listener2String)
  Listener.unregister(id1)
  const result = Listener.execute(id2)
  expect(result).toBe('listener2')
  expect(Listener.execute(id1)).toBeUndefined()
  expect(warnSpy).toHaveBeenCalledWith(`listener with id ${id1} not found`)
  warnSpy.mockRestore()
})

test('register should return unique IDs', () => {
  const id1 = Listener.register(emptyListener)
  const id2 = Listener.register(listener2Unique)
  expect(id1).not.toBe(id2)
})

const multiArgListener = (a: string, b: number, c: boolean): void => {
  testState.receivedArgs = [a, b, c]
}

test('execute should pass multiple arguments correctly', () => {
  testState.receivedArgs = []
  const id = Listener.register(multiArgListener)
  Listener.execute(id, 'hello', 42, true)
  expect(testState.receivedArgs).toStrictEqual(['hello', 42, true])
})
