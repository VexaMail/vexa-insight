import { scheduledRunDueAtMs } from './scheduledRunDueAtMs'

/**
 * When the scheduler starts the next ingest: at the due time, or at its next
 * one-minute tick when that has already come.
 */
export function computeNextScheduledRun(
  now: Date,
  intervalMinutes: number,
  lastRunAt: Date | null,
): Date {
  const nextTick = new Date(now)
  nextTick.setSeconds(0, 0)
  nextTick.setMinutes(nextTick.getMinutes() + 1)
  const dueAt = scheduledRunDueAtMs(now, intervalMinutes, lastRunAt)
  return new Date(Math.max(dueAt, nextTick.getTime()))
}
