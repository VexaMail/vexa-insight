import { getDb, userTwoFactor } from '@/lib/db'
import { matchTotpStep } from '@/utils/totp'
import { and, eq, lt } from 'drizzle-orm'
import { getTwoFactorRow } from './getTwoFactorRow'
import { readTotpSecret } from './readTotpSecret'

/**
 * Whether the code is the app's current one. An accepted code is spent: the
 * same one, or an older one, seen over a shoulder does not work again.
 */
export function spendTotpCode(
  userId: string,
  code: string,
  nowMs = Date.now(),
): boolean {
  const row = getTwoFactorRow(userId)
  const secret = row && readTotpSecret(row.secret)
  const step = secret ? matchTotpStep(secret, code, nowMs) : null
  if (step === null) return false
  return (
    getDb()
      .update(userTwoFactor)
      .set({ lastStep: step })
      .where(
        and(eq(userTwoFactor.userId, userId), lt(userTwoFactor.lastStep, step)),
      )
      .run().changes > 0
  )
}
