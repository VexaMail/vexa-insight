import { MAX_REPORT_MESSAGES } from './maxReportMessages'

/** Whether every count is a whole number and their sum stays within bounds. */
export function isPlausibleMessageCount(counts: readonly number[]): boolean {
  if (counts.some((count) => count < 0 || !Number.isSafeInteger(count))) {
    return false
  }
  return counts.reduce((sum, count) => sum + count, 0) <= MAX_REPORT_MESSAGES
}
