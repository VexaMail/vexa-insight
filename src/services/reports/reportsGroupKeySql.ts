import {
  ipAddresses,
  ipHostnameEnrichments,
  normalizedEvents,
  rawReports,
} from '@/lib/db'
import type { ReportsGroupKey } from '@/types/reports'
import type { SQL } from 'drizzle-orm'
import { sql } from 'drizzle-orm'

/** The expression each grouped view of the reports page groups by. */
export const reportsGroupKeySql: Readonly<
  Record<ReportsGroupKey, SQL<string | null>>
> = {
  source: sql`${ipAddresses.ip}`,
  result: sql`case
    when ${normalizedEvents.spfAligned} = 1 and ${normalizedEvents.dkimAligned} = 1 then 'both'
    when ${normalizedEvents.dkimAligned} = 1 then 'dkim'
    when ${normalizedEvents.spfAligned} = 1 then 'spf'
    else ${normalizedEvents.disposition} end`,
  receiver: sql`${rawReports.orgName}`,
  host: sql`${ipHostnameEnrichments.hostname}`,
  country: sql`${ipAddresses.countryCode}`,
}
