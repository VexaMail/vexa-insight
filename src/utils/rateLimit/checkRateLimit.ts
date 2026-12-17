import { pruneExpiredEntries } from './pruneExpiredEntries'
import { PRUNE_INTERVAL } from './pruneInterval'
import { store } from './store'

/**
 * Returns true if the request is allowed, false if rate limit exceeded.
 * Caller should return 429 when false.
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number,
): boolean {
  const now = Date.now()
  const entry = store.get(key)
  if (!entry || now >= entry.resetAtMs) {
    store.set(key, { count: 1, resetAtMs: now + windowMs })
    if (store.size % PRUNE_INTERVAL === 0) pruneExpiredEntries(now)
    return true
  }
  if (entry.count >= limit) {
    return false
  }
  entry.count += 1
  return true
}
