import { maxKeptDiagnosticsAgeMs } from '@/constants/diagnostics'
import type {
  DiagnosticsOverviewCheck,
  DiagnosticsOverviewRow,
} from '@/types/diagnostics'
import { isDiagnosticsRunIncomplete } from '@/utils/diagnostics'
import { buildDiagnosticsOverviewCheck } from './buildDiagnosticsOverviewCheck'
import { forgetDomainDnsRun } from './forgetDomainDnsRun'
import { getDomainDnsRun } from './getDomainDnsRun'
import { storeDiagnosticsOverviewCheck } from './storeDiagnosticsOverviewCheck'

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
  forgetDomainDnsRun(domainName)
  const { dns, failedHosts, checkedAt } = await getDomainDnsRun(
    domainId,
    domainName,
  )
  const keepsPrevious =
    previous === null ||
    Date.parse(checkedAt) - Date.parse(previous.checkedAt) <
      maxKeptDiagnosticsAgeMs
  const isIncomplete = isDiagnosticsRunIncomplete(dns, failedHosts)
  if (keepsPrevious && isIncomplete) return null
  const check = buildDiagnosticsOverviewCheck({ dns, checkedAt })
  storeDiagnosticsOverviewCheck(domainId, check, isIncomplete)
  return check
}
