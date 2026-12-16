import type { SpfMechanismFields, SpfMechanismName } from '@/types/diagnostics'
import { isIPv4, isIPv6 } from 'node:net'
import { parseSpfCidr } from './parseSpfCidr'
import { SpfAbort } from './SpfAbort'

/** `ip4:network[/len]` or `ip6:network[/len]`. */
export function parseSpfIpTerm(
  name: SpfMechanismName,
  rest: string,
): SpfMechanismFields {
  const match = /^:([^/]+)(?:\/(.*))?$/.exec(rest)
  const network = match?.[1] ?? ''
  const valid = name === 'ip4' ? isIPv4(network) : isIPv6(network)
  if (!valid) {
    throw new SpfAbort('permerror', `Invalid mechanism: ${name}${rest}`)
  }
  const max = name === 'ip4' ? 32 : 128
  const prefix = parseSpfCidr(match?.[2], max, max)
  return {
    name,
    value: network,
    cidr4: name === 'ip4' ? prefix : 32,
    cidr6: name === 'ip6' ? prefix : 128,
  }
}
