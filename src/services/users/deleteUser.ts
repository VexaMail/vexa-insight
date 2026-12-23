import { getDb, users } from '@/lib/db'
import { and, count, eq, ne } from 'drizzle-orm'
import { UserRuleError } from './UserRuleError'

/** Deletes an account and returns its username for the audit entry. */
export function deleteUser(id: string) {
  const db = getDb()

  const currentUser = db.select().from(users).where(eq(users.id, id)).get()
  if (!currentUser) {
    throw new UserRuleError('User not found.')
  }

  if (currentUser.role === 'admin') {
    const admins = db
      .select({ count: count() })
      .from(users)
      .where(and(eq(users.role, 'admin'), ne(users.id, id)))
      .get()
    if (!admins || admins.count === 0) {
      throw new UserRuleError('Cannot delete the last admin.')
    }
  }

  db.delete(users).where(eq(users.id, id)).run()
  return { username: currentUser.username }
}
