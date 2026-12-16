import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import { parsePublicHistory } from './parsePublicHistory'
import { publicHistoryKey } from './publicHistoryKey'

/** The saved scans, or null when the browser refuses to read them. */
export function readPublicHistory(): PublicDomainReport[] | null {
  try {
    return parsePublicHistory(localStorage.getItem(publicHistoryKey))
  } catch {
    return null
  }
}
