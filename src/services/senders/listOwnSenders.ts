import { getDb, ownSenders } from '@/lib/db'
import type { OwnSender } from '@/types/senders'
import { asc } from 'drizzle-orm'

export async function listOwnSenders(): Promise<OwnSender[]> {
  return getDb()
    .select({
      id: ownSenders.id,
      name: ownSenders.name,
      addresses: ownSenders.addresses,
    })
    .from(ownSenders)
    .orderBy(asc(ownSenders.id))
}
