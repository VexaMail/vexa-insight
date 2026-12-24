import { getDb, jobRuns } from '@/lib/db'
import type { IngestActivityPoint } from '@/types/ingest'
import { ingestWindowStart } from '@/utils/ingest'
import { gte, sql } from 'drizzle-orm'
import { emptyIngestDay } from './emptyIngestDay'

/**
 * Ingestion totals of each of the last `days` days in UTC, oldest first. A day
 * without a run is there too, with zeros: it is how an outage shows.
 */
export async function getIngestActivity(
  days: number = 30,
  now: Date = new Date(),
): Promise<IngestActivityPoint[]> {
  const db = getDb()
  const since = ingestWindowStart(days, now)

  const recorded = await db
    .select({
      date: sql<string>`strftime('%Y-%m-%d', ${jobRuns.runAt}, 'unixepoch')`.as(
        'day',
      ),
      successfulRuns: sql<number>`sum(case when ${jobRuns.errorCount} = 0 and ${jobRuns.completedAt} is not null then 1 else 0 end)`,
      failedRuns: sql<number>`sum(case when ${jobRuns.errorCount} > 0 then 1 else 0 end)`,
      processed: sql<number>`sum(${jobRuns.processed})`,
      ingested: sql<number>`sum(${jobRuns.ingested})`,
      errors: sql<number>`sum(${jobRuns.errorCount})`,
    })
    .from(jobRuns)
    .where(gte(jobRuns.runAt, since))
    .groupBy(sql`day`)

  const byDate = new Map(recorded.map((point) => [point.date, point]))
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(since.getTime() + index * 86_400_000)
      .toISOString()
      .slice(0, 10)
    return byDate.get(date) ?? emptyIngestDay(date)
  })
}
