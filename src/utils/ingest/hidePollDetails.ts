import type { PollStatus } from '@/types/dashboard'

/** The poll status with its counts, without subjects, servers or errors. */
export function hidePollDetails(status: PollStatus): PollStatus {
  return {
    ...status,
    statusText: null,
    progressItems: {
      ...status.progressItems,
      items: status.progressItems.items.map((item) => ({
        ...item,
        label: 'Report message',
        steps: [],
      })),
    },
  }
}
