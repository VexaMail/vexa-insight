import { maxKeptDiagnosticsAgeMs } from '@/constants/diagnostics'
import type {
  DiagnosticsOverviewCheck,
  DiagnosticsOverviewRow,
} from '@/types/diagnostics'
import { isDiagnosticsRunIncomplete } from '@/utils/diagnostics'
import { buildDiagnosticsOverviewCheck } from './buildDiagnosticsOverviewCheck'
import { getDomainDnsRecords } from './getDomainDnsRecords'
import { getReportedDkimSelectors } from './getReportedDkimSelectors'
import { storeDiagnosticsOverviewCheck } from './storeDiagnosticsOverviewCheck'
import { trackDnsLookupFailures } from './trackDnsLookupFailures'

/**
 * Runs one domain's DNS checks now and stores the outcome for the index. A run
 * that a failed lookup left incomplete is neither stored nor returned (null), because the
 * failure would read as a missing record, unless the stored run is too old to
 * keep.
 */
export async function runDiagnosticsOverviewCheck({
  domainId,
  domainName,
  check: previous,
}: DiagnosticsOverviewRow): Promise<DiagnosticsOverviewCheck | null> {
  const now = new Date()
  const checkedAt = now.toISOString()
  const selectors = await getReportedDkimSelectors(domainId, domainName)
  const { value: dns, failedHosts } = await trackDnsLookupFailures(async () =>
    getDomainDnsRecords(domainName, selectors),
  )
  const keepsPrevious =
    previous === null ||
    now.getTime() - Date.parse(previous.checkedAt) < maxKeptDiagnosticsAgeMs
  if (keepsPrevious && isDiagnosticsRunIncomplete(dns, failedHosts)) return null
  const check = buildDiagnosticsOverviewCheck({ dns, checkedAt })
  await storeDiagnosticsOverviewCheck(domainId, check)
  return check
}
