import { forensicReports } from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { DAY_SECONDS } from '@/utils/dates'
import { and, count, gte, lt } from 'drizzle-orm'
import { forensicDomainScope } from './forensicDomainScope'

/**
 * Failure reports already stored for a domain and its subdomains on the UTC
 * day of `unixSeconds`, by the arrival date the sender gave.
 */
export function countForensicReportsForDay(
  tx: ReportTransaction,
  domain: string,
  unixSeconds: number,
): number {
  const dayStart = unixSeconds - (unixSeconds % DAY_SECONDS)
  const row = tx
    .select({ n: count() })
    .from(forensicReports)
    .where(
      and(
        forensicDomainScope(domain),
        gte(forensicReports.arrivalDate, dayStart),
        lt(forensicReports.arrivalDate, dayStart + DAY_SECONDS),
      ),
    )
    .get()
  return row?.n ?? 0
}
