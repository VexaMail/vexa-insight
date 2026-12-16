import { readIpv4Mapped } from '@/services/security'
import { isIPv6 } from 'node:net'

/** Lowercases an address and reads an IPv4-mapped IPv6 address, however written, as IPv4 (RFC 7208 section 5). */
export function normalizeSpfIp(ip: string): string {
  const lower = ip.trim().toLowerCase()
  return (isIPv6(lower) ? readIpv4Mapped(lower) : null) ?? lower
}
