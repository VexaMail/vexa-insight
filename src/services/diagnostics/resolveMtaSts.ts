import type { MtaStsResult } from '@/types/diagnostics'
import { emptyMtaStsResult } from './emptyMtaStsResult'
import { fetchMtaStsPolicy } from './fetchMtaStsPolicy'
import { MTA_STS_HOSTNAME_REGEX } from './mtaStsHostnameRegex'
import { resolveTxtSafe } from './resolveTxtSafe'
import { txtRecordsWithVersion } from './txtRecordsWithVersion'
import { withDiagnosticsCache } from './withDiagnosticsCache'

export async function resolveMtaSts(domain: string): Promise<MtaStsResult> {
  return withDiagnosticsCache(`mta-sts:${domain}`, 5 * 60 * 1000, async () => {
    if (!MTA_STS_HOSTNAME_REGEX.test(domain)) {
      return emptyMtaStsResult()
    }
    const hostname = `_mta-sts.${domain}`
    const txtRecords = await resolveTxtSafe(hostname)
    const records = txtRecordsWithVersion(txtRecords, /^v\s*=\s*STSv1\b/i)
    const [record] = records
    if (record === undefined) {
      return emptyMtaStsResult()
    }

    const isWellFormed =
      /^v=STSv1\s*;/.test(record) &&
      /;\s*id=[a-z0-9]{1,32}\s*(?:;|$)/i.test(record)
    const policy = await fetchMtaStsPolicy(domain)

    return {
      raw: records.join('\n'),
      // Senders ignore every record when there are several (RFC 8461 3.1).
      valid: records.length === 1 && isWellFormed,
      policyHost: `mta-sts.${domain}`,
      ...policy,
    }
  })
}
