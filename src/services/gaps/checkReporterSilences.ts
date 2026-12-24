import { dispatchReportEvent } from '@/services/notifications'
import type { ReporterSilence } from '@/types/gaps'
import { toIsoDayFromUnixSeconds } from '@/utils/dates'
import { isReportCoverageStale } from '@/utils/gaps'
import { getLastReportDays } from './getLastReportDays'
import { getReporterSilences } from './getReporterSilences'

/**
 * Dispatches `reports.reporter_stopped` for each regular receiver that is
 * exactly one day past its own threshold, so a daily run announces a silence
 * once. A domain that lost every receiver is left to `reports.stopped`.
 * Returns the silences notified.
 */
export async function checkReporterSilences(
  nowMs = Date.now(),
): Promise<ReporterSilence[]> {
  const [silences, lastDays] = await Promise.all([
    getReporterSilences(nowMs),
    getLastReportDays(),
  ])
  const staleDomainIds = new Set(
    lastDays
      .filter((row) => isReportCoverageStale(row.lastReportDay, nowMs))
      .map((row) => row.domainId),
  )
  const starting = silences.filter(
    ({ domainId, coverage }) =>
      !staleDomainIds.has(domainId) &&
      coverage.daysSilent === (coverage.silentAfterDays ?? 0) + 1,
  )
  for (const { domainName, coverage } of starting) {
    dispatchReportEvent('reports.reporter_stopped', domainName, {
      reporter: coverage.orgName,
      lastReportDate: toIsoDayFromUnixSeconds(coverage.lastReportEnd),
      silentDays: coverage.daysSilent,
      typicalGapDays: coverage.typicalGapDays,
      reportsLast30Days: coverage.recentReportCount,
    })
  }
  return starting
}
