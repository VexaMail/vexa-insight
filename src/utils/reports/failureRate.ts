import type { ReportsWindowSummary } from '@/types/reports'

/** Unrounded share of failing messages; null for a window without messages. */
export function failureRate(
  summary: ReportsWindowSummary | null,
): number | null {
  if (!summary || summary.messages === 0) return null
  return summary.failingMessages / summary.messages
}
