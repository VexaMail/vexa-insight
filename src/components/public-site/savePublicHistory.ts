import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import type { PublicHistorySave } from '../../types/public-check/PublicHistorySave'
import { mergePublicHistory } from './mergePublicHistory'
import { readPublicHistory } from './readPublicHistory'
import { retainPublicHistory } from './retainPublicHistory'
import { writePublicHistory } from './writePublicHistory'

/** Stores the scan locally and returns the stored history plus whether it really persisted. */
export function savePublicHistory(
  report: PublicDomainReport,
): PublicHistorySave {
  const stored = readPublicHistory()
  // An unreadable history may hold other scans: never write over it.
  if (stored === null) return { entries: [report], status: 'not-saved' }
  const entries = retainPublicHistory(
    mergePublicHistory(stored, report),
    report.domain,
  )
  return {
    entries,
    status: writePublicHistory(entries) ? 'saved' : 'not-saved',
  }
}
