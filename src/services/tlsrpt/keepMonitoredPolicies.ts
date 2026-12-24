import { domains, getDb } from '@/lib/db'
import type { TlsReport } from '@/types/tlsrpt'
import { pickTlsReportPolicies } from '@/utils/tlsrpt'
import { inArray } from 'drizzle-orm'

/**
 * The report with only the policies of domains this instance already
 * monitors; null when it has none. The HTTPS receiver is unauthenticated, as
 * RFC 8460 requires, so this keeps it from storing data about anybody else's
 * domains.
 */
export function keepMonitoredPolicies(report: TlsReport): TlsReport | null {
  const names = [...new Set(report.policies.map((p) => p.policyDomain))]
  if (names.length === 0) return null
  const rows = getDb()
    .select({ name: domains.name })
    .from(domains)
    .where(inArray(domains.name, names))
    .all()
  if (rows.length === 0) return null
  return pickTlsReportPolicies(report, new Set(rows.map((row) => row.name)))
}
