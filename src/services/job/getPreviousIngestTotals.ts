import { getDb, jobRuns } from '@/lib/db'
import type { IngestWindowTotals } from '@/types/ingest'
import { ingestWindowStart } from '@/utils/ingest'
import { and, gte, lt, lte, sql } from 'drizzle-orm'

/**
 * Totals of the `days` days before the last `days` days. Null when the run
 * history starts inside that window: a partial window is no fair baseline.
 */
export async function getPreviousIngestTotals(
  days: number,
  now: Date,
): Promise<IngestWindowTotals | null> {
  const db = getDb()
  const to = ingestWindowStart(days, now)
  const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000)

  const [covered] = await db
    .select({ id: jobRuns.id })
    .from(jobRuns)
    .where(lte(jobRuns.runAt, from))
    .limit(1)
  if (!covered) return null

  const [totals] = await db
    .select({
      processed: sql<number>`coalesce(sum(${jobRuns.processed}), 0)`,
      ingested: sql<number>`coalesce(sum(${jobRuns.ingested}), 0)`,
    })
    .from(jobRuns)
    .where(and(gte(jobRuns.runAt, from), lt(jobRuns.runAt, to)))
  return totals ?? null
}
