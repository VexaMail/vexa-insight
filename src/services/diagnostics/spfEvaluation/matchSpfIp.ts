import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { matchesSpfCidr } from './matchesSpfCidr'

/** `ip4` and `ip6` match the client against a network without any DNS query. */
export async function matchSpfIp(
  term: SpfMechanismTerm,
  _scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const prefix = term.name === 'ip4' ? term.cidr4 : term.cidr6
  return Promise.resolve(
    matchesSpfCidr(state.identity.ip, term.value ?? '', prefix),
  )
}
