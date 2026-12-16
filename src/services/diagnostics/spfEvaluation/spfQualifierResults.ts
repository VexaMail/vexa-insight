import type { SpfEvaluationResult, SpfQualifier } from '@/types/diagnostics'

/** The result a matching mechanism returns, by its qualifier. */
export const SPF_QUALIFIER_RESULTS: Readonly<
  Record<SpfQualifier, SpfEvaluationResult>
> = {
  '': 'pass',
  '+': 'pass',
  '-': 'fail',
  '~': 'softfail',
  '?': 'neutral',
}
