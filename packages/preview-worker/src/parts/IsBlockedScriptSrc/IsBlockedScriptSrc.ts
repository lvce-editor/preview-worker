import { isAbsoluteFileSystemPath } from '../IsAbsoluteFileSystemPath/IsAbsoluteFileSystemPath.ts'

export const isBlockedScriptSrc = (src: string): boolean => {
  return /^\/\//.test(src) || isAbsoluteFileSystemPath(src) || /^(?:data|javascript|blob):/i.test(src) || /^(?:file):/i.test(src)
}
