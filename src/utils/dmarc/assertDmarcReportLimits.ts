import type { ParseResult } from '@/types/dmarc'

import { hasControlCharacter } from './hasControlCharacter'
import { isPlausibleMessageCount } from './isPlausibleMessageCount'
import { isPlausibleReportDomain } from './isPlausibleReportDomain'
import { isPlausibleReportPeriod } from './isPlausibleReportPeriod'
import { MAX_DOMAIN_LENGTH } from './maxDomainLength'
import { MAX_REPORT_LABEL_LENGTH } from './maxReportLabelLength'

/**
 * Throws when a parsed report lacks its domain or dates, or carries values no
 * real reporter sends: anyone can mail a report, and these values reach the
 * totals and the domain list.
 */
export function assertDmarcReportLimits(report: ParseResult): void {
  const { reportId, orgName, beginDate, endDate } = report.rawReport
  if (!isPlausibleReportPeriod(beginDate, endDate)) {
    throw new Error('Invalid DMARC XML: invalid date range')
  }
  if (report.domain === '') {
    throw new Error('Invalid DMARC XML: missing policy domain')
  }
  if (report.domain.length > MAX_DOMAIN_LENGTH) {
    throw new Error('Invalid DMARC XML: domain is too long')
  }
  if (!isPlausibleReportDomain(report.domain)) {
    throw new Error('Invalid DMARC XML: invalid domain')
  }
  if (hasControlCharacter(reportId) || hasControlCharacter(orgName)) {
    throw new Error(
      'Invalid DMARC XML: control characters in report id or organisation',
    )
  }
  if (Math.max(reportId.length, orgName.length) > MAX_REPORT_LABEL_LENGTH) {
    throw new Error('Invalid DMARC XML: report id or organisation is too long')
  }
  if (!isPlausibleMessageCount(report.events.map((e) => e.count))) {
    throw new Error('Invalid DMARC XML: invalid message count')
  }
}
