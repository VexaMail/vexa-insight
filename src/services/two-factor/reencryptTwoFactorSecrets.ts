import { getDb, userTwoFactor } from '@/lib/db'
import { decryptSecret, encryptSecret } from '@/services/crypto'
import { eq } from 'drizzle-orm'

/** Moves the authenticator secrets onto a new instance key; returns how many. */
export function reencryptTwoFactorSecrets(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  const db = getDb()
  const rows = db.select().from(userTwoFactor).all()
  for (const row of rows) {
    const secret = decryptSecret(row.secret, oldSecretKey)
    db.update(userTwoFactor)
      .set({ secret: encryptSecret(secret, newSecretKey) })
      .where(eq(userTwoFactor.userId, row.userId))
      .run()
  }
  return rows.length
}
