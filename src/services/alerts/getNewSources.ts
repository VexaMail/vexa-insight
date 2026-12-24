import { domains, getDb, ipAddresses, normalizedEvents } from '@/lib/db'
import type { NewSourceTotals } from '@/types/alerts'
import { and, desc, eq, gte, not, sql } from 'drizzle-orm'
import { hasOlderReport } from './hasOlderReport'

/**
 * Addresses whose first report for a domain ends after `since` (Unix seconds)
 * and that sent at least `minMessages`, busiest first. A domain without older
 * reports is left out: there every sender would be new.
 */
export async function getNewSources(
  since: number,
  minMessages: number,
  domainName: string | null,
): Promise<NewSourceTotals[]> {
  const total = sql<number>`sum(${normalizedEvents.count})`.mapWith(Number)
  return getDb()
    .select({
      domain: domains.name,
      ip: ipAddresses.ip,
      firstReport:
        sql<number>`min(${normalizedEvents.reportBeginDate})`.mapWith(Number),
      total,
      aligned:
        sql<number>`sum(case when ${normalizedEvents.spfAligned} = 1 or ${normalizedEvents.dkimAligned} = 1 then ${normalizedEvents.count} else 0 end)`.mapWith(
          Number,
        ),
    })
    .from(normalizedEvents)
    .innerJoin(domains, eq(normalizedEvents.domainId, domains.id))
    .innerJoin(ipAddresses, eq(normalizedEvents.ipAddressId, ipAddresses.id))
    .where(
      and(
        gte(normalizedEvents.reportEndDate, since),
        domainName === null ? undefined : eq(domains.name, domainName),
      ),
    )
    .groupBy(domains.id, ipAddresses.id)
    .having(
      and(
        gte(total, minMessages),
        hasOlderReport(since),
        not(hasOlderReport(since, ipAddresses.id)),
      ),
    )
    .orderBy(desc(total), ipAddresses.ip)
}
