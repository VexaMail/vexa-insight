import type { SpfCheckResult, SpfTreeNode } from '@/types/diagnostics'
import { extractSpfEffectiveLookupMechanisms } from './extractSpfEffectiveLookupMechanisms'
import { SPF_LOOKUP_LIMIT } from './spfLookupLimit'

export function analyzeLimits(
  spf: string,
  tree: SpfTreeNode | null,
): SpfCheckResult[] {
  const checks: SpfCheckResult[] = []

  const lookups =
    tree?.lookupCount ?? extractSpfEffectiveLookupMechanisms(spf).length
  const counted =
    tree === null
      ? `Estimated ${String(lookups)} DNS lookups`
      : `${String(lookups)} DNS lookups with every include expanded`
  const withinLimit = lookups <= SPF_LOOKUP_LIMIT

  checks.push({
    name: 'DNS lookup limit (max 10)',
    passed: withinLimit,
    detail: withinLimit
      ? `${counted} (within the 10-lookup limit).`
      : `${counted}. Exceeds the 10-lookup limit, which causes PermError.`,
  })

  const recordLength = spf.length
  const withinCharLimit = recordLength <= 450
  checks.push({
    name: 'Record length',
    passed: withinCharLimit,
    detail: withinCharLimit
      ? `Record is ${String(recordLength)} characters (under 450-character recommendation).`
      : `Record is ${String(recordLength)} characters. Consider flattening to reduce length.`,
  })

  return checks
}
