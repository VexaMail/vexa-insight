import { NextResponse } from 'next/server'

export function oidcUnavailableResponse(): NextResponse {
  return NextResponse.json(
    {
      error: {
        code: 'BAD_GATEWAY',
        message:
          'The identity provider could not be reached. Please try again later.',
      },
    },
    { status: 502 },
  )
}
