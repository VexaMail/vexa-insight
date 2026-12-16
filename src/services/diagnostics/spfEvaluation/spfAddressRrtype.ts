import { isIPv6 } from 'node:net'

/** The address record type that can match the client: AAAA for IPv6, A otherwise. */
export function spfAddressRrtype(ip: string): 'A' | 'AAAA' {
  return isIPv6(ip) ? 'AAAA' : 'A'
}
