import { getDb, userTwoFactor } from '@/lib/db'
import { eq } from 'drizzle-orm'

/** The stored second factor of an account, set up or half set up. */
export function getTwoFactorRow(
  userId: string,
): typeof userTwoFactor.$inferSelect | undefined {
  return getDb()
    .select()
    .from(userTwoFactor)
    .where(eq(userTwoFactor.userId, userId))
    .get()
}
