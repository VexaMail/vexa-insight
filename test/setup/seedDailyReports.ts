import { DAY_SECONDS } from '@/utils/dates'
import { insertSeedDomains } from './insertSeedDomains'
import { insertSeedEvents } from './insertSeedEvents'
import { insertSeedIp } from './insertSeedIp'
import { insertSeedReport } from './insertSeedReport'
import { resetDmarcDb } from './resetDmarcDb'

/**
 * Replaces the stored reports with one 10-message report about example0.com
 * from 203.0.113.1 per end time (Unix milliseconds), each covering the day
 * before it. The n-th report has the ID `d0-r{n}`.
 */
export function seedDailyReports(endTimesMs: readonly number[]): void {
  resetDmarcDb()
  const now = new Date()
  const [domainId = 0] = insertSeedDomains(1, now)
  const ipId = insertSeedIp(now)
  for (const [reportIndex, endMs] of endTimesMs.entries()) {
    const endUnix = Math.floor(endMs / 1000)
    const beginUnix = endUnix - DAY_SECONDS
    const report = { beginUnix, endUnix, now }
    insertSeedEvents({
      ...report,
      rawReportId: insertSeedReport({ ...report, domainIndex: 0, reportIndex }),
      domainId,
      ipId,
      eventsPerReport: 4,
    })
  }
}
