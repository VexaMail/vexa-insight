import {
  forensicReports,
  ipHostnameEnrichments,
  ipRdnsChanges,
  sourceReviews,
} from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { eq, sql } from 'drizzle-orm'

/**
 * Renames address `from` to `to` in the tables that name it by its text. Where
 * both are there, the operator's latest verdict wins and the hostname already
 * kept for `to` stays.
 */
export function renameIpInTables(
  tx: ReportTransaction,
  from: string,
  to: string,
): void {
  tx.update(ipRdnsChanges)
    .set({ ip: to })
    .where(eq(ipRdnsChanges.ip, from))
    .run()
  tx.update(forensicReports)
    .set({ sourceIp: to })
    .where(eq(forensicReports.sourceIp, from))
    .run()
  tx.run(sql`UPDATE OR IGNORE ${ipHostnameEnrichments} SET ip = ${to}
    WHERE ip = ${from}`)
  tx.delete(ipHostnameEnrichments)
    .where(eq(ipHostnameEnrichments.ip, from))
    .run()
  tx.run(sql`DELETE FROM ${sourceReviews} WHERE ip IN (${from}, ${to}) AND EXISTS (
    SELECT 1 FROM ${sourceReviews} AS other
    WHERE other.ip IN (${from}, ${to})
      AND other.domain_name = ${sourceReviews}.domain_name
      AND (other.reviewed_at, other.id) > (${sourceReviews}.reviewed_at, ${sourceReviews}.id)
  )`)
  tx.update(sourceReviews)
    .set({ ip: to })
    .where(eq(sourceReviews.ip, from))
    .run()
}
