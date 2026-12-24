import type { TlsReport } from '@/types/tlsrpt'
import { isJsonRecord } from './isJsonRecord'

/**
 * A copy of the report that holds only the policies of the given domains, in
 * its stored JSON too. A report that has no other policy is returned as is.
 */
export function pickTlsReportPolicies(
  report: TlsReport,
  policyDomains: ReadonlySet<string>,
): TlsReport {
  const isPicked = report.policies.map((p) => policyDomains.has(p.policyDomain))
  if (isPicked.every(Boolean)) return report
  const raw: unknown = JSON.parse(report.rawJson)
  if (!isJsonRecord(raw) || !Array.isArray(raw['policies'])) {
    throw new TypeError('Invalid TLS-RPT: missing policies')
  }
  // The parser keeps one policy per JSON entry, in the same order.
  const policies = raw['policies'].filter(
    (_: unknown, index) => isPicked[index],
  )
  return {
    ...report,
    policies: report.policies.filter((_, index) => isPicked[index]),
    rawJson: JSON.stringify({ ...raw, policies }),
  }
}
