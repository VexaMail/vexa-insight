import { rawReports } from '@/lib/db'
import type { SQL } from 'drizzle-orm'
import { sql } from 'drizzle-orm'

/**
 * Reports whose ID or organization contains the text, in any letter case.
 * `instr` rather than LIKE, so `%` and `_` in a report ID match themselves.
 */
export function reportsSearchCondition(
  search: string | undefined,
): SQL | undefined {
  const text = search?.trim() ?? ''
  if (text === '') return undefined
  return sql`(instr(lower(${rawReports.reportId}), lower(${text})) > 0 or instr(lower(${rawReports.orgName}), lower(${text})) > 0)`
}
