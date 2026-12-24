import type { ApiRejection } from '@/types/http'
import { hasApiCredentials } from './hasApiCredentials'
import { originMatchesRequest } from './originMatchesRequest'
import { SAFE_METHODS } from './safeMethods'
import { sameOriginRejection } from './sameOriginRejection'

/**
 * A ready 403 for a session-authenticated mutation sent from another origin,
 * including a sibling subdomain or port, which browsers call same-site.
 */
export function requireSameOrigin(request: Request): ApiRejection<403> | null {
  if (SAFE_METHODS.has(request.method.toUpperCase())) return null
  if (hasApiCredentials(request)) return null
  const site = request.headers.get('sec-fetch-site')
  if (site === 'same-origin' || site === 'none') return null
  if (site) {
    return sameOriginRejection()
  }
  const origin = request.headers.get('origin')
  if (origin && originMatchesRequest(origin, request.url)) return null
  return sameOriginRejection()
}
