import { rawReports } from '@/lib/db'
import type { ParseResult } from '@/types/dmarc'
import type { ReportTransaction } from '@/types/reports'
import { reportIdentity } from './reportIdentity'

/**
 * Inserts the raw report row inside the ingest transaction. Returns null when
 * another ingest stored the same report first: the unique constraint turns
 * the race into a no-op instead of a thrown constraint error.
 */
export function insertRawReport(
  tx: ReportTransaction,
  report: ParseResult,
): number | null {
  const raw = report.rawReport
  const inserted = tx
    .insert(rawReports)
    .values({
      ...reportIdentity(report),
      rawXml: raw.rawXml,
      sourceEmail: raw.sourceEmail,
      sourceMessageId: raw.sourceMessageId,
      ingestedAt: new Date(),
    })
    .onConflictDoNothing({
      target: [
        rawReports.reportId,
        rawReports.orgName,
        rawReports.policyDomain,
        rawReports.beginDate,
        rawReports.endDate,
      ],
    })
    .returning({ id: rawReports.id })
    .all()

  return inserted[0]?.id ?? null
}
