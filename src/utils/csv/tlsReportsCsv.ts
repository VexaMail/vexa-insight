import type { TlsReportRow } from '@/types/tlsrpt'
import { toIsoTimeFromUnixSeconds } from '@/utils/dates'
import { toCsv } from './toCsv'

/** TLS reports as CSV, one row per report and policy. */
export function tlsReportsCsv(rows: readonly TlsReportRow[]): string {
  return toCsv(rows, [
    { header: 'report_id', value: (r) => r.reportId },
    { header: 'organization', value: (r) => r.orgName },
    { header: 'begin', value: (r) => toIsoTimeFromUnixSeconds(r.beginDate) },
    { header: 'end', value: (r) => toIsoTimeFromUnixSeconds(r.endDate) },
    { header: 'policy_type', value: (r) => r.policyType },
    { header: 'successful_sessions', value: (r) => r.successfulSessionCount },
    { header: 'failed_sessions', value: (r) => r.failedSessionCount },
    {
      header: 'failures',
      value: (r) =>
        r.failures
          .map((f) =>
            [f.resultType, f.receivingMxHostname, String(f.failedSessionCount)]
              .filter(Boolean)
              .join(' '),
          )
          .join('; '),
    },
  ])
}
