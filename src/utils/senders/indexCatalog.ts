import type { SenderCatalogEntry } from '@/types/senders'
import { catalogIndexes } from './catalogIndexes'

/**
 * The position of the first entry that lists each domain. Built once for each
 * catalog: a page can name tens of thousands of sources.
 */
export function indexCatalog(
  catalog: readonly SenderCatalogEntry[],
): ReadonlyMap<string, number> {
  const known = catalogIndexes.get(catalog)
  if (known) return known
  const index = new Map<string, number>()
  catalog.forEach((entry, position) => {
    for (const domain of entry.domains) {
      const key = domain.toLowerCase()
      if (!index.has(key)) index.set(key, position)
    }
  })
  catalogIndexes.set(catalog, index)
  return index
}
