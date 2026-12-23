import type { BaseInsight } from './BaseInsight'
import { sanitizeInsight } from './sanitizeInsight'

/** The usable insights of a model answer. */
export function sanitizeInsights(items: readonly unknown[]): BaseInsight[] {
  return items
    .map((item) => sanitizeInsight(item))
    .filter((insight) => insight !== null)
}
