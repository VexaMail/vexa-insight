import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { countSpfLookup } from './countSpfLookup'
import { matchesSpfCidr } from './matchesSpfCidr'
import { queryCountedSpfDns } from './queryCountedSpfDns'
import { resolveSpfTarget } from './resolveSpfTarget'
import { spfAddressRrtype } from './spfAddressRrtype'
import { spfPrefixFor } from './spfPrefixFor'

/** `a`: the client is one of the target's addresses, within the CIDR length. */
export async function matchSpfA(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const { ip } = state.identity
  const target = await resolveSpfTarget(term.value, scope, state)
  countSpfLookup(term.raw, state)
  const addresses = await queryCountedSpfDns<string>(
    target,
    spfAddressRrtype(ip),
    state,
  )
  return addresses.some((address) =>
    matchesSpfCidr(ip, address, spfPrefixFor(ip, term)),
  )
}
