import type { ReportRow } from '@/types/reports'
import { toIsoTimeFromUnixSeconds } from '@/utils/dates'
import { toCsv } from './toCsv'

/** Aggregate reports as CSV, one row per report. */
export function reportsCsv(rows: readonly ReportRow[]): string {
  return toCsv(rows, [
    { header: 'report_id', value: (r) => r.reportId },
    { header: 'organization', value: (r) => r.orgName },
    {
      header: 'domains',
      value: (r) => r.relatedDomains?.map((d) => d.domainName).join(' '),
    },
    { header: 'begin', value: (r) => toIsoTimeFromUnixSeconds(r.beginDate) },
    { header: 'end', value: (r) => toIsoTimeFromUnixSeconds(r.endDate) },
    { header: 'received', value: (r) => r.ingestedAt.toISOString() },
    { header: 'messages', value: (r) => r.dmarcOutcome?.totalMessages },
    { header: 'dmarc_fail', value: (r) => r.dmarcOutcome?.failingMessages },
    {
      header: 'partially_aligned',
      value: (r) => r.dmarcOutcome?.partiallyAlignedMessages,
    },
  ])
}
