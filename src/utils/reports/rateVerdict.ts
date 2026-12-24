import type { ReportOutcomeLabel } from '@/types/reports'

/**
 * Pass when every message passes the check, fail when none does, partial in
 * between; nothing when the report has no messages to judge. It reads the
 * counts, since a rounded rate shows 4,998 of 5,000 as 100%.
 */
export function rateVerdict(
  part: number,
  total: number,
): ReportOutcomeLabel | undefined {
  if (total === 0) return undefined
  if (part >= total) return { tone: 'success', label: 'Pass' }
  if (part <= 0) return { tone: 'danger', label: 'Fail' }
  return { tone: 'warning', label: 'Partial' }
}
