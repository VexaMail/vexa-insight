import { forensicReports, getDb } from '@/lib/db'
import type { ForensicReportRow } from '@/types/forensic'
import { and, desc, not } from 'drizzle-orm'
import { forensicDomainScope } from './forensicDomainScope'
import { listMonitoredSubdomains } from './listMonitoredSubdomains'

/**
 * The most recent failure reports for a domain and the subdomains that are not
 * monitored on their own, newest first; all of them without a limit (SQLite
 * reads `limit -1` as none).
 */
export function getForensicReportsForDomain(
  domainName: string,
  limit = -1,
): ForensicReportRow[] {
  const columns = forensicReports
  const domain = domainName.toLowerCase()
  const elsewhere = listMonitoredSubdomains(domain).map(forensicDomainScope)
  return getDb()
    .select({
      id: columns.id,
      reportedDomain: columns.reportedDomain,
      feedbackType: columns.feedbackType,
      authFailure: columns.authFailure,
      sourceIp: columns.sourceIp,
      reportingMta: columns.reportingMta,
      arrivalDate: columns.arrivalDate,
      headerFromDomain: columns.headerFromDomain,
      envelopeFromDomain: columns.envelopeFromDomain,
      dkimDomain: columns.dkimDomain,
      dkimSelector: columns.dkimSelector,
      spfResult: columns.spfResult,
      dkimResult: columns.dkimResult,
      dmarcResult: columns.dmarcResult,
      originalMessageId: columns.originalMessageId,
      listId: columns.listId,
    })
    .from(forensicReports)
    .where(
      and(
        forensicDomainScope(domain),
        ...elsewhere.map((scope) => scope && not(scope)),
      ),
    )
    .orderBy(desc(forensicReports.arrivalDate))
    .limit(limit)
    .all()
}
