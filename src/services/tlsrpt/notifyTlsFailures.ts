import { MAX_WEBHOOK_LIST_ITEMS } from '@/constants/notifications'
import { dispatchReportEvent } from '@/services/notifications'
import type { TlsReport } from '@/types/tlsrpt'

/**
 * Dispatches `tls.failure_detected` once per policy domain that had failed
 * sessions, so a subscriber sees which domain and which failure classes.
 */
export function notifyTlsFailures(report: TlsReport): void {
  for (const policy of report.policies) {
    if (policy.failedSessionCount === 0) continue
    dispatchReportEvent('tls.failure_detected', policy.policyDomain, {
      reportId: report.reportId,
      reportingOrg: report.orgName,
      policyType: policy.policyType,
      successfulSessionCount: policy.successfulSessionCount,
      failedSessionCount: policy.failedSessionCount,
      failures: policy.failureDetails
        .slice(0, MAX_WEBHOOK_LIST_ITEMS)
        .map((detail) => ({
          resultType: detail.resultType,
          receivingMxHostname: detail.receivingMxHostname,
          failedSessionCount: detail.failedSessionCount,
        })),
      failureCount: policy.failureDetails.length,
      reportBeginDate: report.beginDate,
      reportEndDate: report.endDate,
    })
  }
}
