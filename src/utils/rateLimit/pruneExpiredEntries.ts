import { store } from './store'

/** Drops the windows that have ended, so past callers do not accumulate. */
export function pruneExpiredEntries(now: number): void {
  for (const [key, entry] of store) {
    if (now >= entry.resetAtMs) store.delete(key)
  }
}
