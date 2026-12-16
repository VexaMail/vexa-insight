import { expandIpv6 } from './expandIpv6'

/** Whether two addresses are the same one, however an IPv6 is written. */
export function isSameIp(a: string, b: string): boolean {
  return (expandIpv6(a) ?? a) === (expandIpv6(b) ?? b)
}
