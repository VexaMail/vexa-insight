import dns from 'node:dns'
import { isIPv4 } from 'node:net'

/**
 * The A records of a PTR name for an IPv4 address, or its AAAA records for an
 * IPv6 one. A name with no such record answers an empty list; a resolver
 * failure or timeout throws, so it is never mistaken for a mismatch. The timer
 * bounds the whole lookup; the resolver's own timeout applies to each server.
 */
export async function resolveForwardAddresses(
  name: string,
  ip: string,
  timeoutMs: number,
): Promise<string[]> {
  const resolver = new dns.promises.Resolver({ timeout: timeoutMs, tries: 1 })
  const timer = setTimeout(() => {
    resolver.cancel()
  }, timeoutMs)
  try {
    return isIPv4(ip)
      ? await resolver.resolve4(name)
      : await resolver.resolve6(name)
  } catch (error: unknown) {
    const code = (error as NodeJS.ErrnoException).code
    if (code === 'ENOTFOUND' || code === 'ENODATA') return []
    throw error
  } finally {
    clearTimeout(timer)
  }
}
