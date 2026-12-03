import { hasScheme } from '../HasScheme/HasScheme.ts'
import { isBlockedStylesheetHref } from '../IsBlockedStylesheetHref/IsBlockedStylesheetHref.ts'
import { toBaseUrl } from '../ToBaseUrl/ToBaseUrl.ts'

export const resolveStylesheetUri = (documentUri: string, href: string): string => {
  if (!href || href.startsWith('#') || isBlockedStylesheetHref(href)) {
    return ''
  }
  const baseUrl = toBaseUrl(documentUri)
  const resolved = URL.parse(href, baseUrl)
  if (!resolved || /^(?:http|https):$/i.test(resolved.protocol)) {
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
