import { BlockList, isIPv6 } from 'node:net'

/** Whether `ip` falls inside `network/prefix`; addresses of another family never match. */
export function matchesSpfCidr(
  ip: string,
  network: string,
  prefix: number,
): boolean {
  const family = isIPv6(network) ? 'ipv6' : 'ipv4'
  if (isIPv6(ip) !== (family === 'ipv6')) return false
  const list = new BlockList()
  list.addSubnet(network, prefix, family)
  return list.check(ip, family)
}
