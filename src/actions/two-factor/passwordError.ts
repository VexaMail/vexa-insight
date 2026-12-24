import {
  SECOND_FACTOR_LIMIT,
  SECOND_FACTOR_WINDOW_MS,
} from '@/constants/two-factor'
import { verifyPassword } from '@/services/auth'
import type { SignedInAccount } from '@/types/two-factor'
import { checkRateLimit } from '@/utils/rateLimit'

/**
 * Why the typed password does not allow a change, or null when it does. An
 * open session alone must not be enough to change how the account signs in.
 */
export function passwordError(
  { user }: SignedInAccount,
  password: string,
): string | null {
  const key = `account-password:${user.id}`
  if (!checkRateLimit(key, SECOND_FACTOR_LIMIT, SECOND_FACTOR_WINDOW_MS)) {
    return 'Too many attempts. Try again in 15 minutes.'
  }
  return verifyPassword(password, user.passwordHash)
    ? null
    : 'That is not your current password.'
}
