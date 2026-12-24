import { finishDatabaseRewrite, getDb, requestDatabaseRewrite } from '@/lib/db'
import { reencryptWebhookSecrets } from '@/services/notifications'
import { reencryptSndsSecrets } from '@/services/snds'
import { reencryptTwoFactorSecrets } from '@/services/two-factor'
import { reencryptAiApiKey } from './reencryptAiApiKey'
import { reencryptImapPasswords } from './reencryptImapPasswords'
import { reencryptMaxmindLicenseKey } from './reencryptMaxmindLicenseKey'

/**
 * Re-encrypts every secret that hangs off the instance key so a rotation does
 * not orphan them.
 *
 * The stored IMAP passwords, the AI provider key, the MaxMind license key,
 * the SNDS tokens, the webhook signing secrets and the authenticator secrets are
 * all encrypted with a key derived from `SECRET_KEY`. Writing a new key without touching them leaves ciphertext nobody
 * can read: the next configuration load throws, the mailbox stops being polled,
 * and the only visible symptom is a decryption error far from the settings page
 * where it was caused.
 *
 * All of them move or none does: one unreadable secret must not leave the
 * instance split between two keys. The database file is then rewritten, so the
 * values the old key opens do not stay in its free space; when that fails, the
 * next start of the instance does it.
 *
 * Returns how many secrets moved to the new key, and is a no-op when the two
 * keys are the same.
 */
export function reencryptStoredSecrets(
  oldSecretKey: string,
  newSecretKey: string,
): number {
  if (!oldSecretKey || !newSecretKey || oldSecretKey === newSecretKey) return 0
  // The helpers use the same connection, so they run inside this transaction.
  const moved = getDb().transaction(() => {
    const count =
      reencryptImapPasswords(oldSecretKey, newSecretKey) +
      reencryptAiApiKey(oldSecretKey, newSecretKey) +
      reencryptMaxmindLicenseKey(oldSecretKey, newSecretKey) +
      reencryptSndsSecrets(oldSecretKey, newSecretKey) +
      reencryptWebhookSecrets(oldSecretKey, newSecretKey) +
      reencryptTwoFactorSecrets(oldSecretKey, newSecretKey)
    if (count > 0) requestDatabaseRewrite()
    return count
  })
  if (moved > 0) finishDatabaseRewrite()
  return moved
}
