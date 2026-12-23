import { UserRuleError } from '@/services/users'
import { NextResponse } from 'next/server'
import { isUniqueViolation } from './isUniqueViolation'

/** Maps a failed user change to a response without leaking internal errors. */
export function userErrorResponse(err: unknown): NextResponse {
  const message = isUniqueViolation(err)
    ? 'Username already exists'
    : err instanceof UserRuleError
      ? err.message
      : null
  if (message !== null) {
    return NextResponse.json(
      { error: { code: 'BAD_REQUEST', message } },
      { status: 400 },
    )
  }
  console.error('[users] Unexpected error:', err)
  return NextResponse.json(
    { error: { code: 'INTERNAL_ERROR', message: 'The user change failed' } },
    { status: 500 },
  )
}
