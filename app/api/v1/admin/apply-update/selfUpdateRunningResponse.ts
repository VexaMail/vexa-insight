import { NextResponse } from 'next/server'

export function selfUpdateRunningResponse(): NextResponse {
  return NextResponse.json(
    {
      error: {
        code: 'SELF_UPDATE_RUNNING',
        message: 'An update is already in progress.',
      },
    },
    { status: 409 },
  )
}
