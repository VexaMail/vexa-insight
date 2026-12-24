import { TOTP_PERIOD_SECONDS } from '@/constants/two-factor'
import { totpCode } from './totpCode'

/**
 * The time step a code belongs to, or null when it is wrong. The step before
 * and the one after count too, for a phone whose clock is a little off.
 */
export function matchTotpStep(
  secret: string,
  code: string,
  nowMs: number,
): number | null {
  const current = Math.floor(nowMs / 1000 / TOTP_PERIOD_SECONDS)
  const steps = [current, current - 1, current + 1]
  return steps.find((step) => totpCode(secret, step) === code) ?? null
}
