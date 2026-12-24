import { getDb, ownSenders } from '@/lib/db'
import { eq } from 'drizzle-orm'

/** False when no server has that id. */
export async function deleteOwnSender(id: number): Promise<boolean> {
  const rows = await getDb()
    .delete(ownSenders)
    .where(eq(ownSenders.id, id))
    .returning({ id: ownSenders.id })
  return rows.length > 0
}
