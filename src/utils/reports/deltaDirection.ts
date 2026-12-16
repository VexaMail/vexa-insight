import type { ChangeDirection } from '@/types/dashboard'

/** When a rise is bad news, colour the change by its sign; otherwise neutral. */
export function deltaDirection(
  delta: string,
  riseIsBad: boolean,
): ChangeDirection {
  if (!riseIsBad) return 'neutral'
  if (delta.startsWith('+')) return 'worse'
  return delta.startsWith('-') ? 'better' : 'neutral'
}
