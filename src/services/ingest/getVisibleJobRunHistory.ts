import { canSeeMailboxActivity } from '@/services/auth'
import { getJobRunHistory } from '@/services/job'
import type { JobRunRow } from '@/types/jobs'

/** The latest job runs, without error texts the caller may not see. */
export async function getVisibleJobRunHistory(
  limit: number,
): Promise<JobRunRow[]> {
  const runs = await getJobRunHistory(limit)
  if (await canSeeMailboxActivity()) return runs
  return runs.map((run) => ({ ...run, errorSummary: null }))
}
