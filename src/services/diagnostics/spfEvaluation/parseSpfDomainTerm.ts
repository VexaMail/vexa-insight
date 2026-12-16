import type { SpfMechanismFields, SpfMechanismName } from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'

/** `include:` and `exists:` need a domain-spec; `ptr` takes an optional one. */
export function parseSpfDomainTerm(
  name: SpfMechanismName,
  rest: string,
): SpfMechanismFields {
  const value = /^:(.+)$/.exec(rest)?.[1] ?? null
  if ((value === null && (name !== 'ptr' || rest !== '')) || /\s/.test(rest)) {
    throw new SpfAbort('permerror', `Invalid mechanism: ${name}${rest}`)
  }
  return { name, value, cidr4: 32, cidr6: 128 }
}
