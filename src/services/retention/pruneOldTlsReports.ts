import { getDb, tlsReports } from '@/lib/db'
import { toUnixSeconds } from '@/utils/dates'
import { retentionCutoff } from '@/utils/retention'
import { lt } from 'drizzle-orm'

/** Deletes TLS reports past the retention window; their details cascade. */
export function pruneOldTlsReports(now: Date, days: number): number {
  const cutoff = retentionCutoff(now, days)
  if (cutoff === null) return 0
  return getDb()
    .delete(tlsReports)
    .where(lt(tlsReports.endDate, toUnixSeconds(cutoff)))
    .run().changes
}
