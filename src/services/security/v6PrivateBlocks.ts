import { BlockList } from 'node:net'
import { V6_PRIVATE_RANGES } from './v6PrivateRanges'

/**
 * The non-public IPv6 ranges, compared as addresses and not as text, so
 * `0:0:0:0:0:0:0:1` is `::1`. The translation ranges (NAT64, 6to4, Teredo) are
 * among them because they carry an IPv4 address that may be private.
 */
export const V6_PRIVATE_BLOCKS = new BlockList()

for (const [network, prefix] of V6_PRIVATE_RANGES) {
  V6_PRIVATE_BLOCKS.addSubnet(network, prefix, 'ipv6')
}
