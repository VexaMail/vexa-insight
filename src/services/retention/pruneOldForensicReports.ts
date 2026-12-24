import { forensicReports, getDb } from '@/lib/db'
import { toUnixSeconds } from '@/utils/dates'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/** Deletes DMARC failure reports past the retention window. */
export function pruneOldForensicReports(now: Date, days: number): number {
  const cutoff = retentionCutoff(now, days)
  if (cutoff === null) return 0
  return getDb()
    .delete(forensicReports)
    .where(lt(forensicReports.arrivalDate, toUnixSeconds(cutoff)))
    .run().changes
}
