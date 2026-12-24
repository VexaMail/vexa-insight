import { startTwoFactorSetup } from '@/services/two-factor'
import type { SignedInAccount, TwoFactorState } from '@/types/two-factor'
import { passwordError } from './passwordError'

/** Hands out a new secret, which counts once a code confirms it. */
export function startTwoFactor(
  account: SignedInAccount,
  password: string,
): TwoFactorState {
  const error = passwordError(account, password)
  if (error) return { status: 'off', error }
  const setup = startTwoFactorSetup(account.user.id, account.user.username)
  return setup
    ? { status: 'setup', setup }
    : {
        status: 'off',
        error:
          'Not possible: it is on already, or the server has no SECRET_KEY.',
      }
}
