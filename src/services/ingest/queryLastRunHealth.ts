import { EMPTY_LAST_RUN_HEALTH } from '@/constants/ingest'
import { getDb, jobRuns } from '@/lib/db'
import type { LastRunHealth } from '@/types/ingest'
import { jobRunDurationMs } from '@/utils/ingest'
import { desc } from 'drizzle-orm'

/** The newest job run, or an empty record when none has run yet. */
export async function queryLastRunHealth(): Promise<LastRunHealth> {
  const [last] = await getDb()
    .select({
      lastRunAt: jobRuns.runAt,
      lastRunSuccess: jobRuns.success,
      lastProcessed: jobRuns.processed,
      lastIngested: jobRuns.ingested,
      lastErrorCount: jobRuns.errorCount,
      lastErrorSummary: jobRuns.errorSummary,
      completedAt: jobRuns.completedAt,
    })
    .from(jobRuns)
    .orderBy(desc(jobRuns.runAt))
    .limit(1)
  if (!last) return EMPTY_LAST_RUN_HEALTH
  const { completedAt, ...facts } = last
  return {
    ...facts,
    lastDurationMs: jobRunDurationMs({
      runAt: last.lastRunAt,
      completedAt,
      success: last.lastRunSuccess,
      errorSummary: last.lastErrorSummary,
    }),
  }
}
