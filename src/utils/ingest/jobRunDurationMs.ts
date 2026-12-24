import { RUN_NEVER_COMPLETED_SUMMARY } from '@/constants/ingest'
import type { FinishedJobRun } from '@/types/jobs'

/**
 * How long a finished run took, in ms. Null while it runs, when it crashed,
 * or when the clock went back during it. The end stored for a crashed run is
 * its last heartbeat or, in older rows, which have no error text, the time of
 * the recovery; neither is when it ended.
 */
export function jobRunDurationMs(run: FinishedJobRun): number | null {
  if (run.completedAt === null) return null
  const crashed =
    !run.success &&
    (run.errorSummary === null ||
      run.errorSummary === RUN_NEVER_COMPLETED_SUMMARY)
  if (crashed) return null
  const elapsed = run.completedAt.getTime() - run.runAt.getTime()
  return elapsed < 0 ? null : elapsed
}
