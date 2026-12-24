import { getDb, rawReports } from '@/lib/db'
import type { ReportRow } from '@/types/reports'
import { inArray } from 'drizzle-orm'
import { attachDmarcOutcome } from './mappers/attachDmarcOutcome'
import { attachRelatedDomains } from './mappers/attachRelatedDomains'
import { reportListSelection } from './reportListSelection'

/** The list rows of these reports, in the order of the ids. */
export async function listReportsByIds(ids: number[]): Promise<ReportRow[]> {
  const rows = await getDb()
    .select(reportListSelection)
    .from(rawReports)
    .where(inArray(rawReports.id, ids))
  const byId = new Map(rows.map((row) => [row.id, row]))
  return attachDmarcOutcome(
    await attachRelatedDomains(ids.flatMap((id) => byId.get(id) ?? [])),
  )
}
