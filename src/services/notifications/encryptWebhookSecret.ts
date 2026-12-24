import { encryptSecret } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'

/**
 * The value to store for a signing secret; null means the endpoint has none.
 * Without a key it throws, because the alternative is to store plaintext.
 */
export function encryptWebhookSecret(secret: string | null): string | null {
  if (!secret) return null
  const secretKey = resolveSecretKey()
  if (!secretKey) {
    throw new Error(
      'SECRET_KEY is not set, so the webhook signing secret cannot be stored.',
    )
  }
  return encryptSecret(secret, secretKey)
}
