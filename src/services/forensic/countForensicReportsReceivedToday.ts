import { forensicReports } from '@/lib/db'
import type { ReportTransaction } from '@/types/reports'
import { and, count, gte } from 'drizzle-orm'
import { forensicDomainScope } from './forensicDomainScope'

/**
 * Failure reports stored since the start of the UTC day for a domain and its
 * subdomains, by the time they were stored.
 */
export function countForensicReportsReceivedToday(
  tx: ReportTransaction,
  domain: string,
): number {
  const dayStart = new Date()
  dayStart.setUTCHours(0, 0, 0, 0)
  const row = tx
    .select({ n: count() })
    .from(forensicReports)
    .where(
      and(
        forensicDomainScope(domain),
        gte(forensicReports.ingestedAt, dayStart),
      ),
    )
    .get()
  return row?.n ?? 0
}
