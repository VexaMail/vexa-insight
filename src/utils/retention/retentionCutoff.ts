import { RETENTION_DAY_MS } from '@/constants/retention'

/**
 * Start of the oldest UTC day still kept, or null when everything is. Whole
 * days, because the daily totals can only be pruned by the day.
 */
export function retentionCutoff(now: Date, days: number): Date | null {
  if (days <= 0) return null
  const today = Math.floor(now.getTime() / RETENTION_DAY_MS)
  return new Date((today - days) * RETENTION_DAY_MS)
}
