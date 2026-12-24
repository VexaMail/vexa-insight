import { SILENCE_CATCH_UP_DAYS } from '@/constants/gaps'

/** Whether a silence passed its threshold recently enough to announce it. */
export function isSilenceDue(silentDays: number, threshold: number): boolean {
  const late = silentDays - threshold
  return late > 0 && late <= SILENCE_CATCH_UP_DAYS
}
