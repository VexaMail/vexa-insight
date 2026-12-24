/**
 * The minute, in unix ms, at which the next scheduled ingest is due: one
 * interval after the last run started, whatever started it. Both ends are cut
 * to the minute, because a run starts a moment after its tick and comparing
 * exact times would slip a minute per run. Without a last run, or with one
 * dated in the future by a clock change, it is due now.
 */
export function scheduledRunDueAtMs(
  now: Date,
  intervalMinutes: number,
  lastRunAt: Date | null,
): number {
  const MINUTE_MS = 60_000
  const nowMinute = Math.floor(now.getTime() / MINUTE_MS)
  if (lastRunAt === null) return nowMinute * MINUTE_MS
  const lastMinute = Math.floor(lastRunAt.getTime() / MINUTE_MS)
  if (lastMinute > nowMinute) return nowMinute * MINUTE_MS
  const step = Math.max(1, Math.floor(intervalMinutes))
  return (lastMinute + step) * MINUTE_MS
}
