/**
 * Normalizes a raw IP string for storage and lookup: trims whitespace, strips
 * the `[...]` brackets IMAP/SMTP sometimes wraps IPv6 literals in, and writes
 * an IPv6 address in its short lowercase form, so that every spelling of one
 * address is the same source. An address that maps an IPv4 one keeps its
 * dotted part. Returns an empty string for input that normalizes to nothing.
 */
export function normalizeIp(ipStr: string): string {
  const ip = ipStr.trim().replace(/^\[|\]$/g, '')
  if (!ip.includes(':')) return ip
  const lower = ip.toLowerCase()
  if (lower.includes('.') || !URL.canParse(`http://[${lower}]`)) return lower
  return new URL(`http://[${lower}]`).hostname.slice(1, -1)
}
