import { publicPathPrefix } from './publicPathPrefix'

export function readPublicDomainPath(): string {
  const path = window.location.pathname.slice(publicPathPrefix().length + 1)
  if (!path || path.includes('/')) return ''
  try {
    return decodeURIComponent(path)
  } catch {
    return ''
  }
}
