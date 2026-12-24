import type { ReportAnalysisResult } from '../contracts'

/**
 * The latest analyses of this process, oldest first, by report and model. A
 * stored report does not change, so opening it again needs no new paid call.
 */
export const reportInsightsCache = new Map<string, ReportAnalysisResult>()
