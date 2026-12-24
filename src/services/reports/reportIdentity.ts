import type { ParseResult } from '@/types/dmarc'
import type { ReportIdentity } from '@/types/reports'

/**
 * The identity a report is stored under. The domain is compared without letter
 * case or trailing dot, as migration 0053 does for the reports stored before.
 */
export function reportIdentity({
  rawReport,
  domain,
}: ParseResult): ReportIdentity {
  return {
    reportId: rawReport.reportId,
    orgName: rawReport.orgName,
    policyDomain: domain.toLowerCase().replace(/\.$/, ''),
    beginDate: rawReport.beginDate,
    endDate: rawReport.endDate,
  }
}
