import { getDb, imapAccounts } from '@/lib/db'
import { decryptSecret, encryptSecret, isEncrypted } from '@/services/crypto'
import { eq } from 'drizzle-orm'

/** Moves the mailbox passwords onto a new instance key. Returns how many moved. */
export function reencryptImapPasswords(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  const db = getDb()
  let moved = 0
  for (const row of db
    .select({ id: imapAccounts.id, password: imapAccounts.password })
    .from(imapAccounts)
    .all()) {
    if (!isEncrypted(row.password)) continue
    const plaintext = decryptSecret(row.password, oldSecretKey)
    db.update(imapAccounts)
      .set({ password: encryptSecret(plaintext, newSecretKey) })
      .where(eq(imapAccounts.id, row.id))
      .run()
    moved += 1
  }
  return moved
}
