import type { SpfEvaluationState } from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'
import { SPF_VOID_LOOKUP_LIMIT } from './spfVoidLookupLimit'

/** Records a void answer; the third one is a permerror. */
export function countSpfVoidLookup(
  name: string,
  state: SpfEvaluationState,
): void {
  state.voidLookups.push(name)
  if (state.voidLookups.length > SPF_VOID_LOOKUP_LIMIT) {
    throw new SpfAbort(
      'permerror',
      `More than ${String(SPF_VOID_LOOKUP_LIMIT)} void lookups: ${state.voidLookups.join(', ')}`,
    )
  }
}
