import type { PreviewState } from '../PreviewState/PreviewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'

export interface Renderer {
  (oldState: PreviewState, newState: PreviewState): RenderCommand
}
