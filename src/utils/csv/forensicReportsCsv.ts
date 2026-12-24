import type { ForensicReportRow } from '@/types/forensic'
import { toIsoTimeFromUnixSeconds } from '@/utils/dates'
import { toCsv } from './toCsv'

/** DMARC failure reports as CSV, one row per reported message. */
export function forensicReportsCsv(rows: readonly ForensicReportRow[]): string {
  return toCsv(rows, [
    {
      header: 'arrival',
      value: (r) => toIsoTimeFromUnixSeconds(r.arrivalDate),
    },
    { header: 'domain', value: (r) => r.reportedDomain },
    { header: 'source_ip', value: (r) => r.sourceIp },
    { header: 'reporting_mta', value: (r) => r.reportingMta },
    { header: 'feedback_type', value: (r) => r.feedbackType },
    { header: 'auth_failure', value: (r) => r.authFailure },
    { header: 'header_from', value: (r) => r.headerFromDomain },
    { header: 'envelope_from', value: (r) => r.envelopeFromDomain },
    { header: 'dkim_domain', value: (r) => r.dkimDomain },
    { header: 'dkim_selector', value: (r) => r.dkimSelector },
    { header: 'spf', value: (r) => r.spfResult },
    { header: 'dkim', value: (r) => r.dkimResult },
    { header: 'dmarc', value: (r) => r.dmarcResult },
    { header: 'message_id', value: (r) => r.originalMessageId },
    { header: 'list_id', value: (r) => r.listId },
  ])
}
