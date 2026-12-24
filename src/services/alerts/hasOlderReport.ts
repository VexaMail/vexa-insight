import { domains, getDb, normalizedEvents } from '@/lib/db'
import type { SQL } from 'drizzle-orm'
import { and, eq, exists, lt, sql } from 'drizzle-orm'
import type { SQLiteColumn } from 'drizzle-orm/sqlite-core'
import { alias } from 'drizzle-orm/sqlite-core'

/**
 * Condition on the outer query's `domains` row: it has a report that ended
 * before `since`, from the address `ipAddressId` when that is given. The `+`
 * keeps SQLite from reading every older record of the domain for each address:
 * those of the address are far fewer.
 */
export function hasOlderReport(since: number, ipAddressId?: SQLiteColumn): SQL {
  const older = alias(normalizedEvents, 'older')
  return exists(
    getDb()
      .select({ one: sql`1` })
      .from(older)
      .where(
        and(
          ipAddressId === undefined
            ? undefined
            : eq(older.ipAddressId, ipAddressId),
          ipAddressId === undefined
            ? eq(older.domainId, domains.id)
            : sql`+${older.domainId} = ${domains.id}`,
          lt(older.reportEndDate, since),
        ),
      ),
  )
}
