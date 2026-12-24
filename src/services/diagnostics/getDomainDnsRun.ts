import { diagnosticsRunTtlMs } from '@/constants/diagnostics'
import type { DomainDnsRun } from '@/types/diagnostics'
import { isDiagnosticsRunIncomplete } from '@/utils/diagnostics'
import { getDomainDnsRecords } from './getDomainDnsRecords'
import { getReportedDkimSelectors } from './getReportedDkimSelectors'
import { trackDnsLookupFailures } from './trackDnsLookupFailures'
import { withDiagnosticsCache } from './withDiagnosticsCache'

/**
 * A domain's DNS lookups, reused for a few minutes. A run that a failed lookup
 * left incomplete is not reused, so the next call asks again.
 */
export async function getDomainDnsRun(
  domainId: number,
  domainName: string,
): Promise<DomainDnsRun> {
  return withDiagnosticsCache(
    `run:${domainName}`,
    diagnosticsRunTtlMs,
    async () => {
      const checkedAt = new Date().toISOString()
      const selectors = await getReportedDkimSelectors(domainId, domainName)
      const { value: dns, failedHosts } = await trackDnsLookupFailures(
        async () => getDomainDnsRecords(domainName, selectors),
      )
      return { dns, failedHosts, checkedAt }
    },
    ({ dns, failedHosts }) => !isDiagnosticsRunIncomplete(dns, failedHosts),
  )
}
