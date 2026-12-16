import { readPublicHistory } from './readPublicHistory'
import { writePublicHistory } from './writePublicHistory'

/** Removes only this domain's saved scans; returns false when storage refuses. */
export function clearPublicHistory(domain: string): boolean {
  const stored = readPublicHistory()
  // An unreadable history may hold other domains: never write over it.
  if (stored === null) return false
  return writePublicHistory(stored.filter((r) => r.domain !== domain))
}
