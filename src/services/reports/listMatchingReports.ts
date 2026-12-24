import type { GetReportsInDateRangeParams, ReportRow } from '@/types/reports'
import { setImmediate } from 'node:timers/promises'
import { listMatchingReportIds } from './listMatchingReportIds'
import { listReportsByIds } from './listReportsByIds'

/**
 * Every report the filters match, in the order asked for. The table is
 * searched once and the rows are read in batches. SQLite answers on the main
 * thread, so other requests get their turn between two batches.
 */
export async function listMatchingReports(
  filters: Omit<GetReportsInDateRangeParams, 'page' | 'pageSize'>,
  batchSize = 1000,
): Promise<ReportRow[]> {
  const ids = await listMatchingReportIds(filters)
  const reports: ReportRow[] = []
  for (let start = 0; start < ids.length; start += batchSize) {
    await setImmediate()
    const batch = await listReportsByIds(ids.slice(start, start + batchSize))
    reports.push(...batch)
  }
  return reports
}
