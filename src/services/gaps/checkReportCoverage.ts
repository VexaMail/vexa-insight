import { REPORT_STALE_DAYS } from '@/constants/gaps'
import { fireAndForgetDispatch } from '@/services/notifications'
import { DAY_SECONDS } from '@/utils/dates'
import { daysSinceReportDay, isSilenceDue } from '@/utils/gaps'
import { claimSilenceNotice } from './claimSilenceNotice'
import { getLastReportDays } from './getLastReportDays'

/**
 * Dispatches `reports.stopped` for each domain whose last report passed the
 * stale threshold in the last days, once per silence. A daily run that did not
 * happen is made up for by the next one. Returns the domains notified.
 */
export async function checkReportCoverage(
  nowMs = Date.now(),
): Promise<string[]> {
  const silent = (await getLastReportDays()).flatMap(
    ({ domainName, lastReportDay }) => {
      if (lastReportDay === null) return []
      const silentDays = daysSinceReportDay(lastReportDay, nowMs)
      return isSilenceDue(silentDays, REPORT_STALE_DAYS) &&
        claimSilenceNotice({ domainName, lastReport: lastReportDay }, nowMs)
        ? [{ domainName, lastReportDay, silentDays }]
        : []
    },
  )
  for (const row of silent) {
    fireAndForgetDispatch('reports.stopped', {
      domain: row.domainName,
      lastReportDate: new Date(row.lastReportDay * DAY_SECONDS * 1000)
        .toISOString()
        .slice(0, 10),
      silentDays: row.silentDays,
    })
  }
  return silent.map((row) => row.domainName)
}
