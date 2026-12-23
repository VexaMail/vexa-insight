import { canSeeMailboxActivity } from '@/services/auth'
import { getPollStatus } from '@/services/job'
import type { PollStatus } from '@/types/dashboard'
import { hidePollDetails } from '@/utils/ingest'

/** The poll status as the current caller may see it. */
export async function getVisiblePollStatus(
  ...args: Parameters<typeof getPollStatus>
): Promise<PollStatus> {
  const status = await getPollStatus(...args)
  return (await canSeeMailboxActivity()) ? status : hidePollDetails(status)
}
