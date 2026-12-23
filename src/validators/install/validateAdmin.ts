import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '../../constants/auth'
import { isString } from '../../utils/install/isString'

export function validateAdmin(
  o: Record<string, unknown>,
): { adminEmail: string; adminPassword: string } | { error: string } {
  const adminEmail = o['adminEmail']
  if (!isString(adminEmail) || adminEmail.trim().length === 0) {
    return { error: 'adminEmail is required' }
  }
  const adminPassword = o['adminPassword']
  if (!isString(adminPassword) || adminPassword.trim().length === 0) {
    return { error: 'adminPassword is required' }
  }
  if (adminPassword.length < MIN_PASSWORD_LENGTH) {
    return { error: PASSWORD_TOO_SHORT_MESSAGE }
  }
  return { adminEmail: adminEmail.trim(), adminPassword }
}
