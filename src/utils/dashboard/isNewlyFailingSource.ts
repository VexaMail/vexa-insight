import { NEW_FAILING_SOURCE_MIN_FAILED } from '@/constants/dashboard'
import type { SourcePeriodRow } from '@/types/dashboard'
import { isReviewedFailure } from './isReviewedFailure'

/**
 * A source failing DMARC for a domain now that did not fail for it before,
 * and that no operator has answered for.
 */
export function isNewlyFailingSource(row: SourcePeriodRow): boolean {
  return (
    row.currentFailed >= NEW_FAILING_SOURCE_MIN_FAILED &&
    row.previousFailed === 0 &&
    !isReviewedFailure(row)
  )
}
