import { isIP } from 'node:net'

/**
 * The bracketed connecting address of a Received field's `from` clause, as
 * Postfix (`from host (rdns [192.0.2.1])`) and Exim (`from host ([192.0.2.1])`)
 * write it; null when it is missing or not an IP address.
 */
export function readReceivedFromIp(received: string): string | null {
  const fromClause = /\bfrom\s([\s\S]*?)\bby\s/i.exec(received)?.[1] ?? ''
  const match = /\[(?:ipv6:)?([0-9a-f:.]+)\]/i.exec(fromClause)
  const ip = match?.[1]
  return ip !== undefined && isIP(ip) !== 0 ? ip : null
}
