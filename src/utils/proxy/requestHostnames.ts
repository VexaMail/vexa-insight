import type { NextRequest } from 'next/server'
import { normalizeHostname } from './normalizeHostname'

/**
 * Every hostname the request carries.
 *
 * `nextUrl` alone is not enough: the shipped server builds it from its bind
 * address (`HOSTNAME`), so the name the visitor used is only present in `Host`
 * and, behind a proxy, in `X-Forwarded-Host`, to which chained proxies append.
 * The client can set these headers, so use the result only to restrict a
 * request, never to grant it something.
 */
export function requestHostnames(request: NextRequest): string[] {
  return [
    request.nextUrl.hostname,
    request.headers.get('host') ?? '',
    ...(request.headers.get('x-forwarded-host') ?? '').split(','),
  ]
    .map((host) => normalizeHostname(host))
    .filter(Boolean)
}
