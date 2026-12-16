import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import { publicHistoryKey } from './publicHistoryKey'

/** Returns false when the browser refuses to persist. */
export function writePublicHistory(entries: PublicDomainReport[]): boolean {
  try {
    localStorage.setItem(publicHistoryKey, JSON.stringify(entries))
    return true
  } catch {
    return false
  }
}
