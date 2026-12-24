import type { AnyColumn, SQL } from 'drizzle-orm'
import { sql } from 'drizzle-orm'

/**
 * Sums a session-count column in floating point: `sum()` fails the whole query
 * when stored integers add up past 64 bits.
 */
export function totalSessions(column: AnyColumn): SQL<number> {
  return sql<number>`total(${column})`
}
