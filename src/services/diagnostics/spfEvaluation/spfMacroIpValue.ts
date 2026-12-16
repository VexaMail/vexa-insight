import { expandIpv6 } from '@/utils/ips'
import { isIPv6 } from 'node:net'

/** `%{i}`: an IPv4 address as is, an IPv6 address as dot-separated nibbles. */
export function spfMacroIpValue(ip: string): string {
  if (!isIPv6(ip)) return ip
  return Array.from(expandIpv6(ip) ?? '').join('.')
}
