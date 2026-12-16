import type {
  SpfEvaluationResult,
  SpfEvaluationScope,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { evaluateSpfRedirect } from './evaluateSpfRedirect'
import { fetchSpfRecord } from './fetchSpfRecord'
import { isValidSpfDomain } from './isValidSpfDomain'
import { parseSpfRecord } from './parseSpfRecord'
import { SPF_MECHANISM_MATCHERS } from './spfMechanismMatchers'
import { SPF_QUALIFIER_RESULTS } from './spfQualifierResults'

/**
 * RFC 7208 check_host() for one domain: its mechanisms left to right, the
 * first match deciding, then `redirect=`, then neutral. permerror and
 * temperror are thrown as `SpfAbort`.
 */
export async function checkSpfHost(
  scope: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<SpfEvaluationResult> {
  if (!isValidSpfDomain(scope.domain)) return 'none'
  const record = await fetchSpfRecord(scope, state)
  if (record === null) return 'none'
  const { mechanisms, redirect } = parseSpfRecord(record)
  for (const term of mechanisms) {
    const matched = await SPF_MECHANISM_MATCHERS[term.name](term, scope, state)
    state.steps.push({
      domain: scope.domain,
      depth: scope.depth,
      term: term.raw,
      matched,
    })
    if (matched) return SPF_QUALIFIER_RESULTS[term.qualifier]
  }
  return redirect === null
    ? 'neutral'
    : evaluateSpfRedirect(redirect, scope, state)
}
