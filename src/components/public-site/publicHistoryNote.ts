import type { PublicHistoryStatus } from '../../types/public-check/PublicHistoryStatus'
import { publicHistoryLimit } from './publicHistoryLimit'

/** What the visitor is told about where the scans are. */
export function publicHistoryNote(status: PublicHistoryStatus): string {
  if (status === 'not-saved')
    return 'This browser did not save this scan. The comparison below is temporary.'
  if (status === 'not-cleared')
    return 'This browser did not remove the saved scans, so they are still here. Try again, or clear the data of this site in the browser settings.'
  return `Scans are kept only in this browser (latest ${String(publicHistoryLimit)} per domain) and never sent to our servers.`
}
