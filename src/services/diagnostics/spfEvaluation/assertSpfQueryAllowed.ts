import type { SpfEvaluationState } from '@/types/diagnostics'
import { createSpfTimeout } from './createSpfTimeout'
import { isPublicSpfQueryName } from './isPublicSpfQueryName'
import { SpfAbort } from './SpfAbort'

/**
 * Refuses a query past the evaluation's time budget, or for a name that only
 * a private resolver could answer: a record or a crafted sender local-part
 * must not turn the check into a probe of internal DNS. Reverse names are
 * built from the already validated client address.
 */
export function assertSpfQueryAllowed(
  name: string,
  rrtype: string,
  state: SpfEvaluationState,
): void {
  if (Date.now() > state.deadline) {
    throw createSpfTimeout()
  }
  if (rrtype !== 'PTR' && !isPublicSpfQueryName(name)) {
    throw new SpfAbort(
      'temperror',
      `${name} is not a public DNS name, so it was not resolved`,
    )
  }
}
