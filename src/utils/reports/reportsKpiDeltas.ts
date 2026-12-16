import type { ReportKpiTileId, ReportsWindowSummary } from '@/types/reports'
import { countDelta } from '@/utils/dashboard'
import { failureRate } from './failureRate'

/** Change of each strip figure against the previous window; null without one. */
export function reportsKpiDeltas(
  summary: ReportsWindowSummary,
  previous: ReportsWindowSummary | null,
): Partial<Record<ReportKpiTileId, string | null>> {
  const failing = failureRate(summary)
  return {
    reports: countDelta({
      current: summary.reports,
      previous: previous?.reports ?? null,
    }),
    reporters: countDelta({
      current: summary.reporters,
      previous: previous?.reporters ?? null,
    }),
    messages: countDelta({
      current: summary.messages,
      previous: previous?.messages ?? null,
    }),
    failing:
      failing === null
        ? null
        : countDelta({ current: failing, previous: failureRate(previous) }),
  }
}
