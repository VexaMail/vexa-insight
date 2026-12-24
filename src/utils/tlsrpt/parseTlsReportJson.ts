import type { TlsReport } from '@/types/tlsrpt'
import { assertTlsReportCounts } from './assertTlsReportCounts'
import { isJsonRecord } from './isJsonRecord'
import { MAX_TLS_REPORT_ROWS } from './maxTlsReportRows'
import { readJsonString } from './readJsonString'
import { readTlsReportPeriod } from './readTlsReportPeriod'
import { readTlsReportPolicy } from './readTlsReportPolicy'

/**
 * Parses an SMTP TLS report (RFC 8460 section 4) from its JSON bytes.
 * Throws on malformed JSON, a missing required field, too many entries or
 * session counts no real report carries.
 */
export function parseTlsReportJson(jsonBuffer: Buffer): TlsReport {
  const rawJson = jsonBuffer.toString('utf-8').replace(/^\uFEFF/, '')
  const root: unknown = JSON.parse(rawJson)
  if (!isJsonRecord(root)) throw new TypeError('Invalid TLS-RPT: not an object')

  const reportId = readJsonString(root, 'report-id')
  const orgName = readJsonString(root, 'organization-name')
  if (reportId === null || orgName === null) {
    throw new TypeError(
      'Invalid TLS-RPT: missing report-id or organization-name',
    )
  }
  if (!Array.isArray(root['policies'])) {
    throw new TypeError('Invalid TLS-RPT: missing policies')
  }
  const policies = root['policies'].map(readTlsReportPolicy)
  const rows = policies.reduce((n, p) => n + 1 + p.failureDetails.length, 0)
  if (rows > MAX_TLS_REPORT_ROWS) {
    throw new RangeError('Invalid TLS-RPT: too many policies or details')
  }
  assertTlsReportCounts(policies)

  return {
    reportId,
    orgName,
    contactInfo: readJsonString(root, 'contact-info'),
    ...readTlsReportPeriod(root['date-range']),
    policies,
    rawJson,
  }
}
