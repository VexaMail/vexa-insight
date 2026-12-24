import type { IpSourceRow } from '@/types/ips'
import { toIsoTimeFromUnixSeconds } from '@/utils/dates'
import { toCsv } from './toCsv'

/** The sending sources list as CSV, one row per IP. */
export function ipSourcesCsv(rows: readonly IpSourceRow[]): string {
  return toCsv(rows, [
    { header: 'source_ip', value: (r) => r.ip },
    { header: 'hostname', value: (r) => r.hostname },
    { header: 'country', value: (r) => r.countryCode },
    { header: 'sender', value: (r) => r.sender?.name },
    { header: 'sender_category', value: (r) => r.sender?.category },
    { header: 'cause', value: (r) => r.cause },
    { header: 'messages', value: (r) => r.totalMessages },
    { header: 'dmarc_pass', value: (r) => r.dmarcPassCount },
    { header: 'spf_aligned', value: (r) => r.spfPassCount },
    { header: 'dkim_aligned', value: (r) => r.dkimPassCount },
    { header: 'quarantined', value: (r) => r.dispositionQuarantine },
    { header: 'rejected', value: (r) => r.dispositionReject },
    {
      header: 'first_seen',
      value: (r) => toIsoTimeFromUnixSeconds(r.firstSeen),
    },
    { header: 'last_seen', value: (r) => toIsoTimeFromUnixSeconds(r.lastSeen) },
  ])
}
