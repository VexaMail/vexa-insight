import type { SpfEvaluationState } from '@/types/diagnostics'
import { SPF_LOOKUP_LIMIT } from '../spfLookupLimit'
import { SpfAbort } from './SpfAbort'

/** Spends one of the ten DNS-querying terms; the eleventh is a permerror. */
export function countSpfLookup(term: string, state: SpfEvaluationState): void {
  state.lookups += 1
  if (state.lookups > SPF_LOOKUP_LIMIT) {
    throw new SpfAbort(
      'permerror',
      `More than ${String(SPF_LOOKUP_LIMIT)} DNS lookups, at ${term}`,
    )
  }
}
