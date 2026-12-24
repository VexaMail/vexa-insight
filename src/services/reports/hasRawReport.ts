import type { getDb } from '@/lib/db'
import { rawReports } from '@/lib/db'
import type { ReportIdentity } from '@/types/reports'
import { and, eq } from 'drizzle-orm'

/**
 * Cheap pre-check for the idempotent ingest: true when this same report is
 * already stored. The insert inside the transaction still guards the race
 * where two ingests of the same report both pass this read.
 */
export function hasRawReport(
  db: ReturnType<typeof getDb>,
  identity: ReportIdentity,
): boolean {
  const existing = db
    .select({ id: rawReports.id })
    .from(rawReports)
    .where(
      and(
        eq(rawReports.reportId, identity.reportId),
        eq(rawReports.orgName, identity.orgName),
        eq(rawReports.policyDomain, identity.policyDomain),
        eq(rawReports.beginDate, identity.beginDate),
        eq(rawReports.endDate, identity.endDate),
      ),
    )
    .limit(1)
    .get()
  return existing !== undefined
}
