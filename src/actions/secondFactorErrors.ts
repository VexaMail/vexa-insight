import type { SecondFactorResult } from '@/types/two-factor'

/** What the login form says when the second factor is not right yet. */
export const SECOND_FACTOR_ERRORS: Readonly<
  Record<Exclude<SecondFactorResult, 'ok'>, string>
> = {
  missing: 'Enter the code from your authenticator app',
  wrong: 'That code is not valid. Wait for the next one and try again',
  limited: 'Too many codes tried. Try again in 15 minutes.',
}
