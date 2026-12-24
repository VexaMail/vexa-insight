import {
  getDb,
  tlsReportFailures,
  tlsReportPolicies,
  tlsReports,
} from '@/lib/db'
import type { TlsReportRow } from '@/types/tlsrpt'
import { desc, eq } from 'drizzle-orm'

/** Every stored TLS report about a policy domain, newest first. */
export function getTlsReportRows(domainName: string): TlsReportRow[] {
  const ofDomain = eq(tlsReportPolicies.policyDomain, domainName.toLowerCase())
  const policies = getDb()
    .select({
      policyId: tlsReportPolicies.id,
      reportId: tlsReports.reportId,
      orgName: tlsReports.orgName,
      beginDate: tlsReports.beginDate,
      endDate: tlsReports.endDate,
      policyType: tlsReportPolicies.policyType,
      successfulSessionCount: tlsReportPolicies.successfulSessionCount,
      failedSessionCount: tlsReportPolicies.failedSessionCount,
    })
    .from(tlsReportPolicies)
    .innerJoin(tlsReports, eq(tlsReports.id, tlsReportPolicies.tlsReportId))
    .where(ofDomain)
    .orderBy(desc(tlsReports.endDate), desc(tlsReportPolicies.id))
    .all()
  const failures = getDb()
    .select({
      policyId: tlsReportFailures.policyId,
      resultType: tlsReportFailures.resultType,
      receivingMxHostname: tlsReportFailures.receivingMxHostname,
      failedSessionCount: tlsReportFailures.failedSessionCount,
    })
    .from(tlsReportFailures)
    .innerJoin(
      tlsReportPolicies,
      eq(tlsReportPolicies.id, tlsReportFailures.policyId),
    )
    .where(ofDomain)
    .all()
  const byPolicy = Map.groupBy(failures, (failure) => failure.policyId)

  return policies.map(({ policyId, ...row }) => ({
    ...row,
    failures: (byPolicy.get(policyId) ?? []).map(
      ({ policyId: _policyId, ...failure }) => failure,
    ),
  }))
}
