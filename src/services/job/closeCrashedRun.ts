import { RUN_NEVER_COMPLETED_SUMMARY } from '@/constants/ingest'
import { getDb, jobRuns } from '@/lib/db'
import { and, eq, isNull } from 'drizzle-orm'

/**
 * Closes a run whose process died as failed. A run opens as successful, so
 * leaving it open would make it the last success. Does nothing when the run
 * has been closed meanwhile.
 */
export function closeCrashedRun(jobRunId: number, lastSeenAt: Date): void {
  getDb()
    .update(jobRuns)
    .set({
      success: false,
      errorCount: 1,
      errorSummary: RUN_NEVER_COMPLETED_SUMMARY,
      completedAt: lastSeenAt,
    })
    .where(and(eq(jobRuns.id, jobRunId), isNull(jobRuns.completedAt)))
    .run()
}
