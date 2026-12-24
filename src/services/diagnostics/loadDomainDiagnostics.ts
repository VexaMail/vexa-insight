import { getDomainsSummaryAll } from '@/services/reports'
import type {
  DiagnosticsQueryWindow,
  DomainDiagnosticsData,
} from '@/types/diagnostics'
import {
  buildDiagnosticsFindings,
  isDiagnosticsRunIncomplete,
} from '@/utils/diagnostics'
import { buildDiagnosticsAdminGuides } from './buildDiagnosticsAdminGuides'
import { buildDiagnosticsOverviewCheck } from './buildDiagnosticsOverviewCheck'
import { computeDomainScore } from './computeDomainScore'
import { getDiagnosticStats } from './getDiagnosticStats'
import { getDomainDnsRecords } from './getDomainDnsRecords'
import { getReportedDkimSelectors } from './getReportedDkimSelectors'
import { storeDiagnosticsOverviewCheck } from './storeDiagnosticsOverviewCheck'
import { trackDnsLookupFailures } from './trackDnsLookupFailures'

/**
 * Loads, in parallel, everything the diagnostics page shows for a domain, and
 * keeps the live run for the diagnostics index unless a failed lookup left it incomplete.
 */
export async function loadDomainDiagnostics(
  domainId: number,
  domainName: string,
  { queryFromDate, queryToDate }: DiagnosticsQueryWindow,
): Promise<DomainDiagnosticsData> {
  const checkedAt = new Date().toISOString()
  const selectors = await getReportedDkimSelectors(domainId, domainName)
  const [summaryResponse, stats, { value: dns, failedHosts }] =
    await Promise.all([
      getDomainsSummaryAll(queryFromDate, queryToDate),
      getDiagnosticStats({
        domainId,
        startDate: queryFromDate,
        endDate: queryToDate,
      }),
      trackDnsLookupFailures(async () =>
        getDomainDnsRecords(domainName, selectors),
      ),
    ])
  const score = computeDomainScore(dns)
  if (!isDiagnosticsRunIncomplete(dns, failedHosts)) {
    await storeDiagnosticsOverviewCheck(
      domainId,
      buildDiagnosticsOverviewCheck({ dns, checkedAt }),
    )
  }
  return {
    domains: summaryResponse.domains.map((d) => ({
      id: d.domainId,
      name: d.domainName,
    })),
    stats,
    dns,
    failedHosts,
    score,
    guides: buildDiagnosticsAdminGuides(dns, stats, score),
    findings: buildDiagnosticsFindings({ dns, checkedAt }),
    checkedAt,
  }
}
