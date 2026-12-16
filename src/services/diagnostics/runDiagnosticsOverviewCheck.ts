import type { DiagnosticsOverviewCheck } from '@/types/diagnostics'
import { buildDiagnosticsOverviewCheck } from './buildDiagnosticsOverviewCheck'
import { getDomainDnsRecords } from './getDomainDnsRecords'
import { getReportedDkimSelectors } from './getReportedDkimSelectors'
import { storeDiagnosticsOverviewCheck } from './storeDiagnosticsOverviewCheck'
import { trackDnsTimeouts } from './trackDnsTimeouts'

/**
 * Runs one domain's DNS checks now and stores the outcome for the index. A run
 * in which any lookup timed out is neither stored nor returned (null), so the
 * previous run stays: a timeout would otherwise read as a missing record.
 */
export async function runDiagnosticsOverviewCheck(
  domainId: number,
  domainName: string,
): Promise<DiagnosticsOverviewCheck | null> {
  const checkedAt = new Date().toISOString()
  const selectors = await getReportedDkimSelectors(domainId, domainName)
  const { value: dns, timedOut } = await trackDnsTimeouts(async () =>
    getDomainDnsRecords(domainName, selectors),
  )
  if (timedOut) return null
  const check = buildDiagnosticsOverviewCheck({ dns, checkedAt })
  await storeDiagnosticsOverviewCheck(domainId, check)
  return check
}
