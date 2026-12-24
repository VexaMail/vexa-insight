import { getDb, userTwoFactor } from '@/lib/db'
import { and, eq, isNull } from 'drizzle-orm'
import { createRecoveryCodes } from './createRecoveryCodes'
import { hashRecoveryCode } from './hashRecoveryCode'
import { spendTotpCode } from './spendTotpCode'

/**
 * Turns the second factor on once the app gives a right code. Returns the
 * recovery codes, which are stored only as digests, or null.
 */
export function confirmTwoFactorSetup(
  userId: string,
  code: string,
): string[] | null {
  if (!spendTotpCode(userId, code.replaceAll(/\s/g, ''))) return null
  const codes = createRecoveryCodes()
  const enabled = getDb()
    .update(userTwoFactor)
    .set({ enabledAt: new Date(), recoveryCodes: codes.map(hashRecoveryCode) })
    .where(
      and(eq(userTwoFactor.userId, userId), isNull(userTwoFactor.enabledAt)),
    )
    .run()
  return enabled.changes > 0 ? codes : null
}
