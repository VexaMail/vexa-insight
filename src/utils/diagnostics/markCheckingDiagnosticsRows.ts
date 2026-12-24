import type {
  DiagnosticsOverviewProgress,
  DiagnosticsOverviewRow,
} from '@/types/diagnostics'

/** Marks the rows of `queue` whose turn has not come yet; none after an error. */
export function markCheckingDiagnosticsRows(
  rows: readonly DiagnosticsOverviewRow[],
  queue: readonly number[],
  { done, error }: Pick<DiagnosticsOverviewProgress, 'done' | 'error'>,
): DiagnosticsOverviewRow[] {
  const waiting = new Set(error === null ? queue.slice(done) : [])
  return rows.map((row) => ({ ...row, isChecking: waiting.has(row.domainId) }))
}
