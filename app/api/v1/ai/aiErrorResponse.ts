import { AIServiceErrorException } from '@/services/ai'
import { NextResponse } from 'next/server'
import { AI_ERROR_STATUS_MAP } from './aiErrorStatusMap'

/** Maps an AI service error to its status; anything else is a plain 500. */
export function aiErrorResponse(err: unknown, logTag: string): NextResponse {
  if (err instanceof AIServiceErrorException) {
    const { code, message, providerMessage } = err
    // A provider can repeat part of a rejected key in its answer.
    const detail = code === 'UNAUTHORIZED' ? '' : (providerMessage ?? '')
    console.error(`${logTag} ${code}: ${message}`, detail)
    return NextResponse.json(
      { error: { code, message } },
      { status: AI_ERROR_STATUS_MAP[code] ?? 500 },
    )
  }
  console.error(`${logTag} Unexpected error:`, err)
  return NextResponse.json(
    {
      error: { code: 'UNKNOWN', message: 'An unexpected error occurred.' },
    },
    { status: 500 },
  )
}
