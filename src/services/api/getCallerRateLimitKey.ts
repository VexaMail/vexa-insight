import { getSessionActor } from '@/services/auth'
import { hasValidApiKey } from '@/services/credentials'
import { getRateLimitKeyFromHeaders } from '@/utils/rateLimit'
import type { NextRequest } from 'next/server'

/**
 * Who a request counts against: the signed-in user, the shared API key once it
 * has been validated, or the client address. A header value that proves nothing
 * never picks the bucket, so changing it does not reset the count.
 */
export async function getCallerRateLimitKey(
  request: NextRequest,
): Promise<string> {
  const actor = await getSessionActor()
  if (actor) return `user:${actor.id}`
  if (await hasValidApiKey()) return 'api-key'
  return getRateLimitKeyFromHeaders(request.headers)
}
