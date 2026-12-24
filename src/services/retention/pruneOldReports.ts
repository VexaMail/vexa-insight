import { eventRollupDaily, getDb } from '@/lib/db'
import { DAY_SECONDS, toUnixSeconds } from '@/utils/dates'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'
import { setImmediate } from 'node:timers/promises'
import { deleteReportBatch } from './deleteReportBatch'

/**
 * Deletes aggregate reports past the retention window, then the daily totals
 * of the same days, so both keep agreeing.
 */
export async function pruneOldReports(
  now: Date,
  days: number,
): Promise<number> {
  const cutoff = retentionCutoff(now, days)
  if (cutoff === null) return 0
  const cutoffSeconds = toUnixSeconds(cutoff)
  let removed = 0
  let batch = deleteReportBatch(cutoffSeconds)
  while (batch > 0) {
    removed += batch
    await setImmediate()
    batch = deleteReportBatch(cutoffSeconds)
  }
  getDb()
    .delete(eventRollupDaily)
    .where(lt(eventRollupDaily.day, cutoffSeconds / DAY_SECONDS))
    .run()
  return removed
}
