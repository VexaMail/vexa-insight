import type { PublicCheckError } from '@/types/public-check'
import { clientIpFromHeaders } from '@/utils/security'
import { NextResponse } from 'next/server'
import { allowPublicCheck } from './allowPublicCheck'

/** The answer for a caller over the request budget, or null to go on. */
export function refusePublicCheck(
  headers: Headers,
): NextResponse<PublicCheckError> | null {
  if (allowPublicCheck(clientIpFromHeaders(headers) ?? 'anonymous')) return null
  return NextResponse.json(
    { error: 'Too many checks. Please wait a minute and try again.' },
    { status: 429, headers: { 'Retry-After': '60' } },
  )
}
