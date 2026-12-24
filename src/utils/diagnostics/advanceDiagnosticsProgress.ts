import { diagnosticsOverviewMaxAgeMs } from '@/constants/diagnostics'
import type {
  DiagnosticsOverviewProgress,
  DiagnosticsOverviewRow,
} from '@/types/diagnostics'
import { staleDiagnosticsDomainIds } from './staleDiagnosticsDomainIds'

/** Counts one more batch; a row that is still stale got no complete answer. */
export function advanceDiagnosticsProgress(
  progress: DiagnosticsOverviewProgress,
  batchSize: number,
  updates: readonly DiagnosticsOverviewRow[],
): DiagnosticsOverviewProgress {
  const stillStale = staleDiagnosticsDomainIds(
    updates,
    Date.now(),
    diagnosticsOverviewMaxAgeMs,
  )
  return {
    ...progress,
    done: progress.done + batchSize,
    incomplete: progress.incomplete + stillStale.length,
  }
}
