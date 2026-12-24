import { LOOPBACK_HOSTS } from './loopbackHosts'

/**
 * Returns true when the server is bound to a loopback or unspecified address.
 *
 * Next builds `request.url` from the bind address (`HOSTNAME`), not from the
 * `Host` header, so this says nothing about who sent the request: that is only
 * known from headers the client can set, which must not open this gate.
 * Bracketed IPv6 hostnames are unwrapped before lookup.
 */
export function isLoopbackRequest(request: Request): boolean {
  try {
    const url = new URL(request.url)
    const host = url.hostname.replace(/^\[|\]$/g, '')
    return LOOPBACK_HOSTS.has(host)
  } catch {
    return false
  }
}
