import { SECOND_FACTOR_ERRORS } from '@/actions/secondFactorErrors'
import { checkSecondFactor, removeTwoFactor } from '@/services/two-factor'
import type { SignedInAccount, TwoFactorState } from '@/types/two-factor'
import { passwordError } from './passwordError'
import { recordTwoFactorChange } from './recordTwoFactorChange'

/** Turning it off takes both factors, like signing in. */
export async function turnTwoFactorOff(
  account: SignedInAccount,
  password: string,
  code: string,
): Promise<TwoFactorState> {
  const error = passwordError(account, password)
  if (error) return { status: 'on', error }
  const result = checkSecondFactor(account.user.id, code)
  if (result !== 'ok') {
    return { status: 'on', error: SECOND_FACTOR_ERRORS[result] }
  }
  if (removeTwoFactor(account.user.id)) {
    await recordTwoFactorChange(account, 'disabled')
  }
  return { status: 'off' }
}
