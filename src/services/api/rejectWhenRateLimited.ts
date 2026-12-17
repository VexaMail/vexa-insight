import type { RateLimitWindow } from '@/types/api'
import { checkRateLimit } from '@/utils/rateLimit'
import type { NextRequest } from 'next/server'
import { NextResponse } from 'next/server'
import { getCallerRateLimitKey } from './getCallerRateLimitKey'

/**
 * A ready 429 when the caller exceeded `limit` requests in `windowMs` for this
 * scope, counted per caller (see `getCallerRateLimitKey`).
 */
export async function rejectWhenRateLimited(
  request: NextRequest,
  scope: string,
  { limit, windowMs }: RateLimitWindow,
): Promise<NextResponse | null> {
  const caller = await getCallerRateLimitKey(request)
  if (checkRateLimit(`${scope}:${caller}`, limit, windowMs)) {
    return null
  }
  return NextResponse.json(
    { error: { code: 'RATE_LIMITED', message: 'Too many requests' } },
    { status: 429 },
  )
}
