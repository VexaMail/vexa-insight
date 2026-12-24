import type { SenderCatalogEntry } from '@/types/senders'
import { indexCatalog } from './indexCatalog'

/**
 * The first catalog entry one of whose domains `name` falls under, in the
 * order of the catalog and not by the longest domain.
 */
export function findCatalogEntry(
  catalog: readonly SenderCatalogEntry[],
  name: string,
): SenderCatalogEntry | null {
  const index = indexCatalog(catalog)
  const labels = name.toLowerCase().replace(/\.$/, '').split('.')
  const positions = labels.flatMap(
    (_, start) => index.get(labels.slice(start).join('.')) ?? [],
  )
  return catalog[Math.min(...positions)] ?? null
}
