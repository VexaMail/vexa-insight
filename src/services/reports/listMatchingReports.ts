import type { GetReportsInDateRangeParams, ReportRow } from '@/types/reports'
import { getReportsInDateRange } from './getReportsInDateRange'

/**
 * Every report the filters match, in the order asked for, read in batches. Keyed by id,
 * so a report that arrives between two batches does not repeat a row.
 */
export async function listMatchingReports(
  filters: Omit<GetReportsInDateRangeParams, 'page' | 'pageSize'>,
  batchSize = 1000,
): Promise<ReportRow[]> {
  const reports = new Map<number, ReportRow>()
  for (let page = 1; ; page += 1) {
    const { items } = await getReportsInDateRange({
      ...filters,
      page,
      pageSize: batchSize,
    })
    for (const item of items) reports.set(item.id, item)
    if (items.length < batchSize) return [...reports.values()]
  }
}
