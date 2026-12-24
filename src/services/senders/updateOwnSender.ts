import { getDb, ownSenders } from '@/lib/db'
import type { OwnSenderUpdate } from '@/validators/senders'
import { eq } from 'drizzle-orm'

/** Applies a partial change; false when no server has that id. */
export async function updateOwnSender(
  id: number,
  patch: OwnSenderUpdate,
  nowMs = Date.now(),
): Promise<boolean> {
  const rows = await getDb()
    .update(ownSenders)
    .set({ ...patch, updatedAt: Math.floor(nowMs / 1000) })
    .where(eq(ownSenders.id, id))
    .returning({ id: ownSenders.id })
  return rows.length > 0
}
