'use server'

import { getSession } from '@/services/auth'
import type { TwoFactorState } from '@/types/two-factor'
import { confirmTwoFactor } from './confirmTwoFactor'
import { startTwoFactor } from './startTwoFactor'
import { turnTwoFactorOff } from './turnTwoFactorOff'

/**
 * Sets up, confirms or turns off the second factor of the signed-in account.
 * The state comes back from the browser, so nothing here relies on it.
 */
export async function twoFactorAction(
  state: TwoFactorState,
  formData: FormData,
): Promise<TwoFactorState> {
  const current = await getSession()
  if (!current) return { ...state, error: 'Your session has ended. Sign in.' }
  const read = (name: string): string => {
    const value = formData.get(name)
    return typeof value === 'string' ? value : ''
  }
  switch (read('step')) {
    case 'start':
      return startTwoFactor(current, read('password'))
    case 'confirm':
      return confirmTwoFactor(current, read('code'), state)
    case 'off':
      return turnTwoFactorOff(current, read('password'), read('code'))
    default:
      return { ...state, error: 'Unknown request.' }
  }
}
