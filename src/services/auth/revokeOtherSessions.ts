import { getDb, sessions } from '@/lib/db'
import { and, eq, ne } from 'drizzle-orm'

/** Ends the account's sessions except the given one; returns how many. */
export function revokeOtherSessions(
  userId: string,
  keptSessionId: string,
): number {
  return getDb()
    .delete(sessions)
    .where(and(eq(sessions.userId, userId), ne(sessions.id, keptSessionId)))
    .run().changes
}
