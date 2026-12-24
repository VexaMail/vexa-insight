import { decryptSecret, isEncrypted } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'

/**
 * The stored MaxMind license key in clear, or null when there is none. A value
 * from before it was encrypted is returned as it is. Throws, with what to do,
 * when the stored value cannot be decrypted.
 */
export function readMaxmindLicenseKey(stored: string | null): string | null {
  if (!stored) return null
  if (!isEncrypted(stored)) return stored
  try {
    return decryptSecret(stored, resolveSecretKey() ?? '')
  } catch (err) {
    throw new Error(
      'The stored MaxMind license key cannot be read with this SECRET_KEY. Save the license key again.',
      { cause: err },
    )
  }
}
