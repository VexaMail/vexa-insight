import {
  getDb,
  ipAddresses,
  ipHostnameEnrichments,
  normalizedEvents,
  rawReports,
} from '@/lib/db'
import type {
  ReportsGroupKey,
  ReportsGroupRow,
  ReportsWindowFilter,
} from '@/types/reports'
import { eq, sql } from 'drizzle-orm'
import { mergeGroupsByHostDomain } from './mergeGroupsByHostDomain'
import { reportsGroupKeySql } from './reportsGroupKeySql'
import { reportsWindowWhere } from './reportsWindowWhere'
import { sumMessagesWhen } from './sumMessagesWhen'
import { toReportsGroupRow } from './toReportsGroupRow'

/**
 * The messages of the reports list's window per source, result, receiver,
 * host or country, most messages first.
 */
export async function getReportsGroups(
  filter: ReportsWindowFilter,
  group: ReportsGroupKey,
): Promise<ReportsGroupRow[]> {
  const where = await reportsWindowWhere(filter)
  if (where === null) return []

  const key = reportsGroupKeySql[group]
  const totals = await getDb()
    .select({
      key,
      messages: sumMessagesWhen(sql`1 = 1`),
      passingMessages: sumMessagesWhen(
        sql`${normalizedEvents.spfAligned} = 1 or ${normalizedEvents.dkimAligned} = 1`,
      ),
      sources: sql<number>`count(distinct ${normalizedEvents.ipAddressId})`,
      hostname: sql<string | null>`max(${ipHostnameEnrichments.hostname})`,
      countryCode: sql<string | null>`max(${ipAddresses.countryCode})`,
    })
    .from(normalizedEvents)
    .innerJoin(rawReports, eq(rawReports.id, normalizedEvents.rawReportId))
    .innerJoin(ipAddresses, eq(ipAddresses.id, normalizedEvents.ipAddressId))
    .leftJoin(
      ipHostnameEnrichments,
      eq(ipHostnameEnrichments.ip, ipAddresses.ip),
    )
    .where(where)
    .groupBy(key)

  return (group === 'host' ? mergeGroupsByHostDomain(totals) : totals)
    .map((row) => toReportsGroupRow(group, row))
    .toSorted(
      (a, b) => b.messages - a.messages || a.label.localeCompare(b.label),
    )
}
