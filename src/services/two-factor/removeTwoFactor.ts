import { getDb, userTwoFactor } from '@/lib/db'
import { eq } from 'drizzle-orm'

/** Returns whether the account had one, set up or half set up. */
export function removeTwoFactor(userId: string): boolean {
  return (
    getDb().delete(userTwoFactor).where(eq(userTwoFactor.userId, userId)).run()
      .changes > 0
  )
}
