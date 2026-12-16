import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import { publicHistoryLimit } from './publicHistoryLimit'

/** Keeps the newest scans of one domain (all selectors together); other domains are untouched. */
export function retainPublicHistory(
  entries: PublicDomainReport[],
  domain: string,
): PublicDomainReport[] {
  const keep = new Set(
    entries
      .filter((r) => r.domain === domain)
      .sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))
      .slice(0, publicHistoryLimit),
  )
  return entries.filter((r) => r.domain !== domain || keep.has(r))
}
