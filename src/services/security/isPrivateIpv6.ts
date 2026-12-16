import { isPrivateIpv4 } from './isPrivateIpv4'
import { readIpv4Mapped } from './readIpv4Mapped'
import { V6_PRIVATE_BLOCKS } from './v6PrivateBlocks'

/**
 * Returns true for an IPv6 address in a range that is not public, and for an
 * IPv4-mapped address whose embedded IPv4 is private, however it is written.
 */
export function isPrivateIpv6(ip: string): boolean {
  const mapped = readIpv4Mapped(ip)
  if (mapped !== null) return isPrivateIpv4(mapped)
  return V6_PRIVATE_BLOCKS.check(ip, 'ipv6')
}
