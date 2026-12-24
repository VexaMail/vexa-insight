import { APP_NAME } from '@/lib/constants'

/** The address an authenticator app reads from the QR code. */
export function totpUri(secret: string, account: string): string {
  const label = encodeURIComponent(`${APP_NAME}:${account}`)
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(APP_NAME)}`
}
