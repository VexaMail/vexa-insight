import type { FinishedJobRun } from '@/types/jobs'

/**
 * How long a finished run took, in ms. Null while it runs, when it crashed,
 * or when the clock went back during it. A run that ends by itself stores the
 * text of its errors, so a failure without one was closed later by the
 * recovery of a crashed run, and its end is the recovery time.
 */
export function jobRunDurationMs(run: FinishedJobRun): number | null {
  if (run.completedAt === null) return null
  if (!run.success && run.errorSummary === null) return null
  const elapsed = run.completedAt.getTime() - run.runAt.getTime()
  return elapsed < 0 ? null : elapsed
}
