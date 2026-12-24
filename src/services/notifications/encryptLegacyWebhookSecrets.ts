import {
  finishDatabaseRewrite,
  getDb,
  requestDatabaseRewrite,
  webhookEndpoints,
} from '@/lib/db'
import { encryptSecret, isEncrypted } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'
import { eq } from 'drizzle-orm'

/**
 * Encrypts signing secrets stored in clear by earlier releases, then rewrites
 * the database file so the old values do not stay in its free space. Safe to
 * call on every boot: it does nothing without a key or without such rows.
 * Returns how many secrets it encrypted.
 */
export function encryptLegacyWebhookSecrets(): number {
  const secretKey = resolveSecretKey()
  if (!secretKey) return 0
  const migrated = getDb().transaction((tx) => {
    let count = 0
    for (const { id, secret } of tx.select().from(webhookEndpoints).all()) {
      if (!secret || isEncrypted(secret)) continue
      tx.update(webhookEndpoints)
        .set({ secret: encryptSecret(secret, secretKey) })
        .where(eq(webhookEndpoints.id, id))
        .run()
      count += 1
    }
    if (count > 0) requestDatabaseRewrite()
    return count
  })
  if (migrated > 0) finishDatabaseRewrite()
  return migrated
}
