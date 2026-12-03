import type { PreviewState } from '../PreviewState/PreviewState.ts'
import type { RenderCommand } from '../RenderCommand/RenderCommand.ts'
import * as GetRenderer from '../GetRenderer/GetRenderer.ts'

export const applyRender = (oldState: PreviewState, newState: PreviewState, diffResult: readonly number[]): readonly RenderCommand[] => {
  const commands: RenderCommand[] = []
  for (const item of diffResult) {
    const fn = GetRenderer.getRenderer(item)
    const result = fn(oldState, newState)
    if (result.length > 0) {
      commands.push(result)
    }
  }
  return commands
}
