import type { SpfMechanismFields, SpfMechanismName } from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'

/** `all` takes no argument. */
export function parseSpfAllTerm(
  name: SpfMechanismName,
  rest: string,
): SpfMechanismFields {
  if (rest !== '') {
    throw new SpfAbort('permerror', `Invalid mechanism: ${name}${rest}`)
  }
  return { name, value: null, cidr4: 32, cidr6: 128 }
}
