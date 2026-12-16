import type {
  MxRecord,
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { countSpfLookup } from './countSpfLookup'
import { matchesSpfCidr } from './matchesSpfCidr'
import { queryCountedSpfDns } from './queryCountedSpfDns'
import { resolveSpfTarget } from './resolveSpfTarget'
import { SpfAbort } from './SpfAbort'
import { spfAddressRrtype } from './spfAddressRrtype'
import { spfPrefixFor } from './spfPrefixFor'
import { SPF_RECORD_NAME_LIMIT } from './spfRecordNameLimit'

/**
 * `mx`: the client is an address of one of the target's mail exchangers.
 * More than ten exchangers is a permerror; a null MX (`.`) has no address.
 */
export async function matchSpfMx(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const { ip } = state.identity
  const target = await resolveSpfTarget(term.value, scope, state)
  countSpfLookup(term.raw, state)
  const exchanges = await queryCountedSpfDns<MxRecord>(target, 'MX', state)
  if (exchanges.length > SPF_RECORD_NAME_LIMIT) {
    throw new SpfAbort(
      'permerror',
      `${target} has more than ${String(SPF_RECORD_NAME_LIMIT)} MX records`,
    )
  }
  for (const { exchange } of exchanges) {
    if (exchange === '' || exchange === '.') continue
    const addresses = await queryCountedSpfDns<string>(
      exchange,
      spfAddressRrtype(ip),
      state,
    )
    if (
      addresses.some((address) =>
        matchesSpfCidr(ip, address, spfPrefixFor(ip, term)),
      )
    ) {
      return true
    }
  }
  return false
}
