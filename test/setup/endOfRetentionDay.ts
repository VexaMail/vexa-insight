import { RETENTION_NOW } from './retentionNow'

/** Unix seconds of the last second of the UTC day `ageDays` days earlier. */
export function endOfRetentionDay(ageDays: number): number {
  const today = Math.floor(RETENTION_NOW.getTime() / 86_400_000)
  return (today - ageDays + 1) * 86_400 - 1
}
