import { getDb, ownSenders } from '@/lib/db'
import type { OwnSenderInput } from '@/validators/senders'

/** Stores a named server and returns its id. */
export async function createOwnSender(
  input: OwnSenderInput,
  nowMs = Date.now(),
): Promise<number> {
  const now = Math.floor(nowMs / 1000)
  const [row] = await getDb()
    .insert(ownSenders)
    .values({ ...input, createdAt: now, updatedAt: now })
    .returning({ id: ownSenders.id })
  if (!row) throw new Error('own sender insert returned no row')
  return row.id
}
