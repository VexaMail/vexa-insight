import { NextResponse } from 'next/server'

/** The answer when no endpoint has the id. */
export function webhookNotFound(): NextResponse {
  return NextResponse.json(
    { error: { code: 'NOT_FOUND', message: 'Webhook endpoint not found' } },
    { status: 404 },
  )
}
