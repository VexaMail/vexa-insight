import { dispatchReportEvent } from '@/services/notifications'
import type { ReporterSilence } from '@/types/gaps'
import { toIsoDayFromUnixSeconds } from '@/utils/dates'
import { isReportCoverageStale, isSilenceDue } from '@/utils/gaps'
import { claimSilenceNotice } from './claimSilenceNotice'
import { getLastReportDays } from './getLastReportDays'
import { getReporterSilences } from './getReporterSilences'

/**
 * Dispatches `reports.reporter_stopped` for each regular receiver that passed
 * its own threshold in the last days, once per silence. A domain that lost every receiver is left to `reports.stopped`.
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
    ({ domainId, domainName, coverage }) =>
      !staleDomainIds.has(domainId) &&
      isSilenceDue(coverage.daysSilent, coverage.silentAfterDays ?? 0) &&
      claimSilenceNotice(
        {
          domainName,
          orgName: coverage.orgName,
          lastReport: coverage.lastReportEnd,
        },
        nowMs,
      ),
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
