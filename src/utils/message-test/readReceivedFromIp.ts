import { isIpAddress } from './isIpAddress'

/**
 * The connecting address in the `from` clause of a Received field, or null.
 * Servers write what they saw in parentheses, `(rdns [192.0.2.1])`, next to
 * the name the client gave, which can itself be an address: that one only
 * counts when there is no other, as Exim writes a client without a name.
 */
export function readReceivedFromIp(received: string): string | null {
  const fromClause = /\bfrom\s([\s\S]*?)\bby\s/i.exec(received)?.[1] ?? ''
  const seen = fromClause.replace(/\b(?:helo|ehlo)[=\s]\s*\[[^\]]*\]/gi, '')
  const inParentheses = seen.slice(seen.indexOf('(') + 1)
  const address = /\[(?:ipv6:)?([0-9a-f:.]+)\]/i
  const ip =
    address.exec(inParentheses)?.[1] ??
    /^([0-9a-f:.]+)\)/i.exec(inParentheses)?.[1] ??
    address.exec(seen)?.[1]
  return ip !== undefined && isIpAddress(ip) ? ip : null
}
