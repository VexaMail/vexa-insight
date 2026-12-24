import type { SenderCatalogEntry } from '@/types/senders'

export const catalogIndexes = new WeakMap<
  readonly SenderCatalogEntry[],
  ReadonlyMap<string, number>
>()
