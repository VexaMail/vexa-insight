import { publicCheckState } from './publicCheckState'

/**
 * Admits a public check when both the caller and the whole process are under
 * their per-minute limits (10 and 60). A refused check consumes neither.
 */
export function allowPublicCheck(caller: string): boolean {
  const now = Date.now()
  const { callers } = publicCheckState
  if (now - publicCheckState.startedAt >= 60_000) {
    publicCheckState.startedAt = now
    publicCheckState.count = 0
  }
  const entry = callers.get(caller)
  const current = entry && now - entry.startedAt < 60_000 ? entry : undefined
  if (current && current.count >= 10) return false
  if (publicCheckState.count >= 60) return false

  publicCheckState.count += 1
  if (current) {
    current.count += 1
    return true
  }
  if (callers.size >= 1000) callers.clear()
  callers.set(caller, { startedAt: now, count: 1 })
  return true
}
