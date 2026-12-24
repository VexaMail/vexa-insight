import { decryptSecret } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'
import { log } from '@/utils/log'

/**
 * The secret of a stored second factor, or null when the instance key does not
 * open it any more. The recovery codes keep working then.
 */
export function readTotpSecret(stored: string): string | null {
  const secretKey = resolveSecretKey()
  if (!secretKey) return null
  try {
    return decryptSecret(stored, secretKey)
  } catch {
    log.error('two_factor.secret_unreadable', {})
    return null
  }
}
