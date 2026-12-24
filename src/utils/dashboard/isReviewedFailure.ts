import type { SourcePeriodRow } from '@/types/dashboard'

/**
 * Whether an operator already answered for this source's failures. A
 * forwarder or an unauthorized source is expected to fail. A legitimate one is
 * not: a verdict given before its failures began does not cover them.
 */
export function isReviewedFailure(
  row: Pick<SourcePeriodRow, 'verdict' | 'reviewedAt' | 'firstFailedAt'>,
): boolean {
  if (row.verdict === null) return false
  if (row.verdict !== 'legitimate') return true
  return (row.reviewedAt ?? 0) >= (row.firstFailedAt ?? 0)
}
