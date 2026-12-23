import type { BaseInsight } from './BaseInsight'
import { sanitizeInsights } from './sanitizeInsights'

/**
 * Extracts an insight array from a parsed JSON value.
 * Handles both `{ insights: [...] }` objects and bare arrays.
 */
export function extractInsightsFromJson(parsed: unknown): BaseInsight[] | null {
  if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
    const obj = parsed as Record<string, unknown>
    if (Array.isArray(obj['insights'])) {
      return sanitizeInsights(obj['insights'])
    }
    return []
  }
  if (Array.isArray(parsed)) {
    return sanitizeInsights(parsed)
  }
  return null
}
