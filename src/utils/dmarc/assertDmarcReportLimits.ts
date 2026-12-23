import type { ParseResult } from '@/types/dmarc'

import { MAX_DOMAIN_LENGTH } from './maxDomainLength'
import { MAX_REPORT_LABEL_LENGTH } from './maxReportLabelLength'

/**
 * Throws when a parsed report carries values no real reporter sends: anyone
 * can mail a report, and these values reach the totals and the domain list.
 */
export function assertDmarcReportLimits(report: ParseResult): void {
  const { reportId, orgName, beginDate, endDate } = report.rawReport
  if (beginDate < 0 || beginDate > endDate) {
    throw new Error('Invalid DMARC XML: invalid date range')
  }
  if (report.domain.length > MAX_DOMAIN_LENGTH) {
    throw new Error('Invalid DMARC XML: domain is too long')
  }
  if (Math.max(reportId.length, orgName.length) > MAX_REPORT_LABEL_LENGTH) {
    throw new Error('Invalid DMARC XML: report id or organisation is too long')
  }
  if (
    report.events.some((e) => e.count < 0 || !Number.isSafeInteger(e.count))
  ) {
    throw new Error('Invalid DMARC XML: invalid message count')
  }
}
