import type { ReportAnalysisResult } from '../contracts'
import { reportInsightsCache } from './reportInsightsCache'

/** Keeps an analysis for the next time the report is opened. */
export function rememberReportInsights(
  key: string,
  result: ReportAnalysisResult,
): ReportAnalysisResult {
  const maxEntries = 200
  reportInsightsCache.delete(key)
  reportInsightsCache.set(key, result)
  const [oldest] = reportInsightsCache.keys()
  if (reportInsightsCache.size > maxEntries && oldest !== undefined) {
    reportInsightsCache.delete(oldest)
  }
  return result
}
