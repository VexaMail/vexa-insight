import type { IngestState } from '@/types/IngestState'

/** An abort stays pending until the job has stopped, then goes back to idle. */
export function nextAbortStatus(
  state: IngestState,
  running: boolean,
): IngestState['abortStatus'] {
  return running ? state.abortStatus : 'idle'
}
