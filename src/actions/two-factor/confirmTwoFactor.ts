import {
  SECOND_FACTOR_LIMIT,
  SECOND_FACTOR_WINDOW_MS,
} from '@/constants/two-factor'
import { revokeOtherSessions } from '@/services/auth'
import { confirmTwoFactorSetup } from '@/services/two-factor'
import type { SignedInAccount, TwoFactorState } from '@/types/two-factor'
import { checkRateLimit } from '@/utils/rateLimit'
import { recordTwoFactorChange } from './recordTwoFactorChange'

/**
 * Turns the second factor on with the first code of the app, and ends the
 * other sessions: they were opened with the password alone.
 */
export async function confirmTwoFactor(
  account: SignedInAccount,
  code: string,
  state: TwoFactorState,
): Promise<TwoFactorState> {
  const { user, session } = account
  const key = `two-factor-confirm:${user.id}`
  if (!checkRateLimit(key, SECOND_FACTOR_LIMIT, SECOND_FACTOR_WINDOW_MS)) {
    return { ...state, error: 'Too many codes tried. Try again in 15 minutes.' }
  }
  const recoveryCodes = confirmTwoFactorSetup(user.id, code)
  if (!recoveryCodes) {
    return {
      ...state,
      error: 'That code is not valid. Check the clock of your phone.',
    }
  }
  revokeOtherSessions(user.id, session.id)
  await recordTwoFactorChange(account, 'enabled')
  return { status: 'on', recoveryCodes }
}
