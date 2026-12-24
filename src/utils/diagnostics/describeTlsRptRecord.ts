import type { TlsRptResult } from '@/types/diagnostics'

/** Where a published TLS-RPT record sends reports, or why it sends none. */
export function describeTlsRptRecord({
  raw,
  valid,
  ruaAddresses,
}: TlsRptResult): string {
  if (valid) return `Reports go to ${ruaAddresses.join(', ')}.`
  return raw?.includes('\n') === true
    ? 'More than one TLS-RPT record is published, so senders ignore all of them.'
    : 'The record must read v=TLSRPTv1; rua=<mailto: or https: address>.'
}
