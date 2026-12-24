import { getDb, webhookEndpoints } from '@/lib/db'
import { decryptSecret, encryptSecret, isEncrypted } from '@/services/crypto'
import { eq } from 'drizzle-orm'

/**
 * Moves the webhook signing secrets onto a new instance key. Returns how many
 * moved.
 */
export function reencryptWebhookSecrets(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  const db = getDb()
  let moved = 0
  for (const { id, secret } of db.select().from(webhookEndpoints).all()) {
    if (!secret || !isEncrypted(secret)) continue
    const plaintext = decryptSecret(secret, oldSecretKey)
    db.update(webhookEndpoints)
      .set({ secret: encryptSecret(plaintext, newSecretKey) })
      .where(eq(webhookEndpoints.id, id))
      .run()
    moved += 1
  }
  return moved
}
