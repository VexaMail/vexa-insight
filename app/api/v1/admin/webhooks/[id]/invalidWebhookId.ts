import { NextResponse } from 'next/server'

/** The answer to an id that is not a whole number. */
export function invalidWebhookId(): NextResponse {
  return NextResponse.json(
    { error: { code: 'INVALID_ID', message: 'id must be numeric' } },
    { status: 400 },
  )
}
