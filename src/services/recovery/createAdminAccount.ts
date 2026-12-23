import { findUserByUsername } from '@/services/auth'
import { createUser } from '@/services/users'
import { assertPasswordLength } from './assertPasswordLength'
import { recordRecoveryEvent } from './recordRecoveryEvent'

/**
 * Creates an administrator account from the CLI, for the deployments that have
 * no SMTP and therefore no email-based recovery. Refuses to overwrite an
 * existing username: replacing a password is `resetAccountPassword`.
 */
export async function createAdminAccount(
  username: string,
  password: string,
): Promise<string> {
  assertPasswordLength(password)
  if (findUserByUsername(username)) {
    throw new Error(`User "${username}" already exists.`)
  }
  const { id } = await createUser({ username, password, role: 'admin' })
  await recordRecoveryEvent({
    action: 'user.created',
    targetType: 'user',
    targetId: id,
    metadata: { role: 'admin' },
  })
  return id
}
