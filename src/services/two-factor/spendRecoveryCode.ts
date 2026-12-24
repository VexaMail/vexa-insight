import { getDb, userTwoFactor } from '@/lib/db'
import { eq } from 'drizzle-orm'
import { hashRecoveryCode } from './hashRecoveryCode'

/** Whether the code is one of the account's; it is removed when it is. */
export function spendRecoveryCode(userId: string, code: string): boolean {
  const digest = hashRecoveryCode(code)
  const isRow = eq(userTwoFactor.userId, userId)
  return getDb().transaction((tx) => {
    const codes =
      tx
        .select({ codes: userTwoFactor.recoveryCodes })
        .from(userTwoFactor)
        .where(isRow)
        .get()?.codes ?? []
    if (!codes.includes(digest)) return false
    tx.update(userTwoFactor)
      .set({ recoveryCodes: codes.filter((stored) => stored !== digest) })
      .where(isRow)
      .run()
    return true
  })
}
