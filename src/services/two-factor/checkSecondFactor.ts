import {
  SECOND_FACTOR_LIMIT,
  SECOND_FACTOR_WINDOW_MS,
} from '@/constants/two-factor'
import type { SecondFactorResult } from '@/types/two-factor'
import { checkRateLimit } from '@/utils/rateLimit'
import { hasTwoFactor } from './hasTwoFactor'
import { spendRecoveryCode } from './spendRecoveryCode'
import { spendTotpCode } from './spendTotpCode'

/**
 * Checks what an account typed besides its password: the app's code or one of
 * its recovery codes. An account without a second factor needs nothing.
 */
export function checkSecondFactor(
  userId: string,
  typed: string,
): SecondFactorResult {
  if (!hasTwoFactor(userId)) return 'ok'
  const code = typed.replaceAll(/\s/g, '')
  if (!code) return 'missing'
  const key = `second-factor:${userId}`
  if (!checkRateLimit(key, SECOND_FACTOR_LIMIT, SECOND_FACTOR_WINDOW_MS)) {
    return 'limited'
  }
  const isRight = /^\d{6}$/.test(code)
    ? spendTotpCode(userId, code)
    : spendRecoveryCode(userId, code)
  return isRight ? 'ok' : 'wrong'
}
