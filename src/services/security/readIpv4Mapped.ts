/**
 * The IPv4 address inside an IPv4-mapped IPv6 one (`::ffff:a.b.c.d`), or null.
 * The URL parser writes every spelling of an address the same way first.
 */
export function readIpv4Mapped(ip: string): string | null {
  const unscoped = ip.split('%', 1)[0] ?? ip
  const canonical = new URL(`http://[${unscoped}]`).hostname
  const match = /^\[::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})\]$/.exec(canonical)
  if (!match?.[1] || !match[2]) return null
  const high = Number.parseInt(match[1], 16)
  const low = Number.parseInt(match[2], 16)
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join('.')
}
