import type { SpfEvaluationState } from '@/types/diagnostics'
import { confirmSpfPtrNames } from './confirmSpfPtrNames'
import { countSpfLookup } from './countSpfLookup'
import { lookupSpfPtrNames } from './lookupSpfPtrNames'

/**
 * `%{p}` (RFC 7208 7.3): a forward-confirmed PTR name of the client, the one
 * under `domain` when there is one, else `unknown`. Its PTR query spends one of
 * the ten lookups, as the `ptr` mechanism does (RFC 7208 4.6.4).
 */
export async function resolveSpfValidatedName(
  domain: string,
  state: SpfEvaluationState,
): Promise<string> {
  countSpfLookup('%{p}', state)
  const answer = await lookupSpfPtrNames(state)
  const names = await confirmSpfPtrNames(
    answer.status === 'ok' ? answer.records : [],
    state,
  )
  return (
    names.find((name) => name === domain || name.endsWith(`.${domain}`)) ??
    names[0] ??
    'unknown'
  )
}
