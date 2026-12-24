import type { ReportsGroupTotals } from '@/types/reports'
import { extractMainDomain } from '@/utils/domains'

/**
 * Hostname groups added up per main domain. An address has one hostname, so
 * the source counts add up too.
 */
export function mergeGroupsByHostDomain(
  groups: readonly ReportsGroupTotals[],
): ReportsGroupTotals[] {
  const merged = new Map<string | null, ReportsGroupTotals>()
  for (const group of groups) {
    const key = extractMainDomain(group.key)
    const known = merged.get(key)
    merged.set(key, {
      key,
      messages: group.messages + (known?.messages ?? 0),
      passingMessages: group.passingMessages + (known?.passingMessages ?? 0),
      sources: group.sources + (known?.sources ?? 0),
      hostname: null,
      countryCode: null,
    })
  }
  return [...merged.values()]
}
