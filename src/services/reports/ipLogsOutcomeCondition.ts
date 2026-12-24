import { normalizedEvents } from '@/lib/db'
import type { IpEventFilter } from '@/types/ips'
import type { SQL } from 'drizzle-orm'
import { and, eq, ne, or } from 'drizzle-orm'

/** Events whose DMARC outcome (SPF or DKIM aligned) matches the filter. */
export function ipLogsOutcomeCondition(filter: IpEventFilter): SQL | undefined {
  const { spfResult, dkimResult } = normalizedEvents
  if (filter === 'all') return undefined
  return filter === 'pass'
    ? or(eq(spfResult, 'pass'), eq(dkimResult, 'pass'))
    : and(ne(spfResult, 'pass'), ne(dkimResult, 'pass'))
}
