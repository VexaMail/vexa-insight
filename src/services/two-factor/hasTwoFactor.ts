import { getTwoFactorRow } from './getTwoFactorRow'

/** Whether the account has to give a code after its password. */
export function hasTwoFactor(userId: string): boolean {
  return Boolean(getTwoFactorRow(userId)?.enabledAt)
}
