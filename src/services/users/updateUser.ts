import { getDb, users } from '@/lib/db'
import type { UserUpdateInput } from '@/types/users'
import { eq } from 'drizzle-orm'
import { assertNotLastAdminDowngrade } from './assertNotLastAdminDowngrade'
import { recordUserUpdate } from './recordUserUpdate'
import { revokeSessionsForPasswordChange } from './revokeSessionsForPasswordChange'
import { UserRuleError } from './UserRuleError'
import { userUpdateValues } from './userUpdateValues'

export async function updateUser(id: string, data: UserUpdateInput) {
  assertNotLastAdminDowngrade(id, data.role)

  const db = getDb()
  const previous = db
    .select({ role: users.role })
    .from(users)
    .where(eq(users.id, id))
    .get()
  if (!previous) throw new UserRuleError('User not found.')

  await db.update(users).set(userUpdateValues(data)).where(eq(users.id, id))

  await recordUserUpdate(id, previous.role, data)
  if (data.password) {
    await revokeSessionsForPasswordChange(id)
  }

  return { success: true }
}
