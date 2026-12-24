import { decryptSecret, isEncrypted } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'

/**
 * The signing secret in clear, or null when the endpoint has none. A value
 * from before secrets were encrypted is returned as it is. Throws when the
 * stored value cannot be decrypted.
 */
export function readWebhookSecret(stored: string | null): string | null {
  if (!stored) return null
  if (!isEncrypted(stored)) return stored
  const secretKey = resolveSecretKey()
  if (!secretKey) throw new Error('SECRET_KEY is not set.')
  return decryptSecret(stored, secretKey)
}
