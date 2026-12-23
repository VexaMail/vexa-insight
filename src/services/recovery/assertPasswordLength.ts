import {
  MIN_PASSWORD_LENGTH,
  PASSWORD_TOO_SHORT_MESSAGE,
} from '@/constants/auth'

/** The CLI skips the API validators, so it applies their password rule here. */
export function assertPasswordLength(password: string): void {
  if (password.length < MIN_PASSWORD_LENGTH) {
    throw new Error(PASSWORD_TOO_SHORT_MESSAGE)
  }
}
