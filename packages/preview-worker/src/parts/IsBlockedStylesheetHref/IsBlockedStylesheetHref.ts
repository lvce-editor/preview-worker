import { isAbsoluteFileSystemPath } from '../IsAbsoluteFileSystemPath/IsAbsoluteFileSystemPath.ts'

export const isBlockedStylesheetHref = (href: string): boolean => {
  return /^\/\//.test(href) || isAbsoluteFileSystemPath(href) || /^(?:data|javascript|blob):/i.test(href) || /^(?:http|https|file):/i.test(href)
}
