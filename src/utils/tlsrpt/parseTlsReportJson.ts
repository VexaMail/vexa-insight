import type { TlsReport } from '@/types/tlsrpt'
import { isJsonRecord } from './isJsonRecord'
import { MAX_TLS_REPORT_ROWS } from './maxTlsReportRows'
import { parseRfc3339ToUnix } from './parseRfc3339ToUnix'
import { readJsonString } from './readJsonString'
import { readTlsReportPolicy } from './readTlsReportPolicy'

/**
 * Parses an SMTP TLS report (RFC 8460 section 4) from its JSON bytes.
 * Throws on malformed JSON, a missing required field or too many entries.
 */
export function parseTlsReportJson(jsonBuffer: Buffer): TlsReport {
  const rawJson = jsonBuffer.toString('utf-8')
  const root: unknown = JSON.parse(rawJson)
  if (!isJsonRecord(root)) throw new TypeError('Invalid TLS-RPT: not an object')

  const reportId = readJsonString(root, 'report-id')
  const orgName = readJsonString(root, 'organization-name')
  if (reportId === null || orgName === null) {
    throw new TypeError(
      'Invalid TLS-RPT: missing report-id or organization-name',
    )
  }
  const range = isJsonRecord(root['date-range']) ? root['date-range'] : {}
  if (!Array.isArray(root['policies'])) {
    throw new TypeError('Invalid TLS-RPT: missing policies')
  }
  const policies = root['policies'].map(readTlsReportPolicy)
  const rows = policies.reduce((n, p) => n + 1 + p.failureDetails.length, 0)
  if (rows > MAX_TLS_REPORT_ROWS) {
    throw new RangeError('Invalid TLS-RPT: too many policies or details')
  }

  return {
    reportId,
    orgName,
    contactInfo: readJsonString(root, 'contact-info'),
    beginDate: parseRfc3339ToUnix(
      readJsonString(range, 'start-datetime'),
      'start-datetime',
    ),
    endDate: parseRfc3339ToUnix(
      readJsonString(range, 'end-datetime'),
      'end-datetime',
    ),
    policies,
    rawJson,
  }
}
