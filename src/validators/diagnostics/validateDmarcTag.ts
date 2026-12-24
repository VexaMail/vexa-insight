import { isValidDmarcPct } from './isValidDmarcPct'
import { policyTagLabels } from './policyTagLabels'

/**
 * Validates a single DMARC tag name/value pair.
 * Returns a warning string if invalid, null if valid.
 */
export function validateDmarcTag(
  name: string,
  value: string,
  validPolicies: Set<string>,
): string | null {
  const policyLabel = policyTagLabels.get(name)
  if (policyLabel && !validPolicies.has(value.toLowerCase())) {
    return `Invalid ${policyLabel} "${value}". Must be none, quarantine, or reject.`
  }
  if (name === 'pct' && !isValidDmarcPct(value)) {
    return `Invalid pct value "${value}". Must be 0-100.`
  }
  if (
    (name === 'adkim' || name === 'aspf') &&
    !['r', 's'].includes(value.toLowerCase())
  ) {
    return `Invalid ${name} value "${value}". Must be r (relaxed) or s (strict).`
  }
  return null
}
