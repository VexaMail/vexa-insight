import type { SpfMechanismFields, SpfMechanismName } from '@/types/diagnostics'
import { parseSpfCidr } from './parseSpfCidr'
import { SpfAbort } from './SpfAbort'

/** `a` or `mx`, with an optional domain-spec and dual CIDR length: `a:host/24//64`. */
export function parseSpfAddressTerm(
  name: SpfMechanismName,
  rest: string,
): SpfMechanismFields {
  const match = /^(?::(.+?))?(?:\/(\d+))?(?:\/\/(\d+))?$/.exec(rest)
  if (!match) {
    throw new SpfAbort('permerror', `Invalid mechanism: ${name}${rest}`)
  }
  return {
    name,
    value: match[1] ?? null,
    cidr4: parseSpfCidr(match[2], 32, 32),
    cidr6: parseSpfCidr(match[3], 128, 128),
  }
}
