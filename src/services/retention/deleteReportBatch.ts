import { REPORT_PRUNE_BATCH_SIZE } from '@/constants/retention'
import { getDb, normalizedEvents, rawReports } from '@/lib/db'
import { inArray, lt } from 'drizzle-orm'

/**
 * Deletes one batch of aggregate reports that ended before `cutoffSeconds`,
 * with their records, and returns how many reports went.
 */
export function deleteReportBatch(cutoffSeconds: number): number {
  return getDb().transaction((tx) => {
    const ids = tx
      .select({ id: rawReports.id })
      .from(rawReports)
      .where(lt(rawReports.endDate, cutoffSeconds))
      .limit(REPORT_PRUNE_BATCH_SIZE)
      .all()
      .map((row) => row.id)
    if (ids.length === 0) return 0
    tx.delete(normalizedEvents)
      .where(inArray(normalizedEvents.rawReportId, ids))
      .run()
    return tx.delete(rawReports).where(inArray(rawReports.id, ids)).run()
      .changes
  })
}
