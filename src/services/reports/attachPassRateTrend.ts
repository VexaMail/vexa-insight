import { getAllowedDomainIds } from '@/services/auth'
import type { PaginatedReports } from '@/types/reports'
import { reportPassRateTrend } from '@/utils/reports'
import { listReportTrendPoints } from './listReportTrendPoints'

/** Adds to each listed report how its receiver's previous ones went. */
export async function attachPassRateTrend(
  page: PaginatedReports,
): Promise<PaginatedReports> {
  if (page.items.length === 0) return page
  const allowedIds = await getAllowedDomainIds()
  const rows = page.items.map((report) => ({
    report,
    domainId: report.relatedDomains?.find(
      (domain) => allowedIds?.includes(domain.domainId) ?? true,
    )?.domainId,
  }))
  const points = await listReportTrendPoints(page.items, [
    ...new Set(rows.flatMap(({ domainId }) => domainId ?? [])),
  ])
  return {
    ...page,
    items: rows.map(({ report, domainId }) => ({
      ...report,
      passRateTrend: reportPassRateTrend(report, domainId, points),
    })),
  }
}
