import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { confirmSpfPtrNames } from './confirmSpfPtrNames'
import { countSpfLookup } from './countSpfLookup'
import { lookupSpfPtrNames } from './lookupSpfPtrNames'
import { resolveSpfTarget } from './resolveSpfTarget'

/**
 * `ptr` (discouraged by RFC 7208 5.5): a forward-confirmed PTR name of the
 * client is the target or under it. A failed PTR lookup does not match.
 */
export async function matchSpfPtr(
  term: SpfMechanismTerm,
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<boolean> {
  const target = await resolveSpfTarget(term.value, scope, state)
  countSpfLookup(term.raw, state)
  const answer = await lookupSpfPtrNames(state)
  if (answer.status !== 'ok') return false
  const names = await confirmSpfPtrNames(answer.records, state)
  return names.some((name) => name === target || name.endsWith(`.${target}`))
}
