import { findUserByUsername } from '@/services/auth'
import { removeTwoFactor } from '@/services/two-factor'
import { recordRecoveryEvent } from './recordRecoveryEvent'

/** Takes the second factor off an account whose phone and codes are lost. */
export async function disableTwoFactor(username: string): Promise<void> {
  const user = findUserByUsername(username)
  if (!user) throw new Error(`User "${username}" not found.`)
  if (!removeTwoFactor(user.id)) {
    throw new Error(`"${username}" has no two-factor authentication.`)
  }
  await recordRecoveryEvent({
    action: 'auth.two_factor.disabled',
    targetType: 'user',
    targetId: user.id,
  })
}
