import type { StateTuple } from '@lvce-editor/viewlet-registry'
import * as ViewletRegistry from '@lvce-editor/viewlet-registry'
import type { PreviewState } from '../PreviewState/PreviewState.ts'

const registry = ViewletRegistry.create<PreviewState>()

export const {
  clear,
  createDirectEventCommandMap,
  dispose,
  get,
  getCommandIds,
  getKeys,
  registerCommands,
  set,
  wrapCommand: wrapObserver,
  wrapGetter,
  wrapSerialCommand: wrapCommand,
} = registry

/**
The registry types `get` as always defined, but it returns undefined for unknown or disposed uids.
*/
export const getOptional = (uid: number): StateTuple<PreviewState> | undefined => {
  return registry.get(uid)
}
