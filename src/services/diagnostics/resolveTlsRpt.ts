import type { TlsRptResult } from '@/types/diagnostics'
import { resolveTxtSafe } from './resolveTxtSafe'
import { txtRecordsWithVersion } from './txtRecordsWithVersion'
import { withDiagnosticsCache } from './withDiagnosticsCache'

export async function resolveTlsRpt(domain: string): Promise<TlsRptResult> {
  return withDiagnosticsCache(`tls-rpt:${domain}`, 5 * 60 * 1000, async () => {
    const hostname = `_smtp._tls.${domain}`
    const txtRecords = await resolveTxtSafe(hostname)
    const records = txtRecordsWithVersion(txtRecords, /^v\s*=\s*TLSRPTv1\b/i)
    const [record] = records
    if (record === undefined) {
      return { raw: null, valid: false, ruaAddresses: [] }
    }

    const ruaAddresses = (/;\s*rua=([^;]+)/.exec(record)?.[1] ?? '')
      .split(',')
      .map((address) => address.trim())
      .filter((address) => address !== '')
    const isUsable =
      ruaAddresses.length > 0 &&
      ruaAddresses.every((address) => /^(?:mailto:|https:)/i.test(address))

    return {
      raw: records.join('\n'),
      // Senders ignore every record when there are several (RFC 8460 3).
      valid: records.length === 1 && /^v=TLSRPTv1\s*;/.test(record) && isUsable,
      ruaAddresses,
    }
  })
}
