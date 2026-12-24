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
import { getDomainDnsRun } from './getDomainDnsRun'
import { storeDiagnosticsOverviewCheck } from './storeDiagnosticsOverviewCheck'

/**
 * Loads, in parallel, everything the diagnostics page shows for a domain, and
 * keeps the DNS run for the diagnostics index unless a failed lookup left it incomplete.
 */
export async function loadDomainDiagnostics(
  domainId: number,
  domainName: string,
  { queryFromDate, queryToDate }: DiagnosticsQueryWindow,
): Promise<DomainDiagnosticsData> {
  const [summaryResponse, stats, { dns, failedHosts, checkedAt }] =
    await Promise.all([
      getDomainsSummaryAll(queryFromDate, queryToDate),
      getDiagnosticStats({
        domainId,
        startDate: queryFromDate,
        endDate: queryToDate,
      }),
      getDomainDnsRun(domainId, domainName),
    ])
  const score = computeDomainScore(dns)
  const isIncomplete = isDiagnosticsRunIncomplete(dns, failedHosts)
  if (!isIncomplete) {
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
    isIncomplete,
    score,
    guides: buildDiagnosticsAdminGuides(dns, stats, score),
    findings: buildDiagnosticsFindings({ dns, checkedAt }),
    checkedAt,
  }
}
