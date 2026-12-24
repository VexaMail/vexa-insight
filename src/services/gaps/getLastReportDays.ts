import { domains, eventRollupDaily, getDb } from '@/lib/db'
import type { LastReportDay } from '@/types/gaps'
import { eq, max } from 'drizzle-orm'

/** The last day with report data for each domain, by domain id. */
export async function getLastReportDays(): Promise<LastReportDay[]> {
  return getDb()
    .select({
      domainId: domains.id,
      domainName: domains.name,
      lastReportDay: max(eventRollupDaily.day),
    })
    .from(domains)
    .leftJoin(eventRollupDaily, eq(eventRollupDaily.domainId, domains.id))
    .groupBy(domains.id, domains.name)
}
