import type { BaseInsight } from './BaseInsight'
import { INSIGHT_ENUM_VALUES } from './insightEnumValues'

/**
 * One insight from a model answer, or null when it is not an object. Only text
 * fields survive, and a severity, tone or strength the cards have no style for
 * falls back to a neutral one instead of breaking the page.
 */
export function sanitizeInsight(item: unknown): BaseInsight | null {
  if (item === null || typeof item !== 'object' || Array.isArray(item)) {
    return null
  }
  const text = Object.fromEntries(
    Object.entries(item).filter(
      ([key, value]) =>
        typeof value === 'string' &&
        (INSIGHT_ENUM_VALUES[key]?.includes(value) ?? true),
    ),
  )
  return {
    category: '',
    severity: 'info',
    title: '',
    explanation: '',
    recommendation: null,
    ...text,
  }
}
