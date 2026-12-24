import { TOTP_SECRET_BYTES } from '@/constants/two-factor'
import { getDb, userTwoFactor } from '@/lib/db'
import { encryptSecret } from '@/services/crypto'
import { resolveSecretKey } from '@/services/settings-store'
import type { TwoFactorSetup } from '@/types/two-factor'
import { base32Encode, totpUri } from '@/utils/totp'
import { isNull } from 'drizzle-orm'
import { randomBytes } from 'node:crypto'

/**
 * Stores a new secret that does not count until a code confirms it, replacing
 * one left half set up. Null when the account already has a second factor or
 * the instance has no key to keep the secret with.
 */
export function startTwoFactorSetup(
  userId: string,
  username: string,
): TwoFactorSetup | null {
  const secretKey = resolveSecretKey()
  if (!secretKey) return null
  const secret = base32Encode(randomBytes(TOTP_SECRET_BYTES))
  const values = {
    secret: encryptSecret(secret, secretKey),
    lastStep: 0,
    recoveryCodes: [],
  }
  const stored = getDb()
    .insert(userTwoFactor)
    .values({ userId, ...values })
    .onConflictDoUpdate({
      target: userTwoFactor.userId,
      set: values,
      setWhere: isNull(userTwoFactor.enabledAt),
    })
    .run()
  return stored.changes > 0 ? { secret, uri: totpUri(secret, username) } : null
}
