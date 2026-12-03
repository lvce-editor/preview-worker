import { hasScheme } from '../HasScheme/HasScheme.ts'
import { isBlockedScriptSrc } from '../IsBlockedScriptSrc/IsBlockedScriptSrc.ts'
import { toBaseUrl } from '../ToBaseUrl/ToBaseUrl.ts'

export const resolveScriptUri = (documentUri: string, src: string): string => {
  if (!src || src.startsWith('#') || isBlockedScriptSrc(src)) {
    return ''
  }
  const baseUrl = toBaseUrl(documentUri)
  const resolved = URL.parse(src, baseUrl)
  if (!resolved) {
    return ''
  }
  if (resolved.protocol === 'file:' && !hasScheme(documentUri)) {
    try {
      return decodeURIComponent(resolved.pathname)
    } catch {
      return ''
    }
  }
  return resolved.href
}
