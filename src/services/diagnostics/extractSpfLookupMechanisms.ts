import { readSpfTerms } from '@/utils/spf'
import { isSpfLookupMechanism } from './isSpfLookupMechanism'

/**
 * Extracts the SPF terms that consume DNS lookups (include, redirect, a, mx,
 * ptr, exists), without their qualifier (+ - ~ ?) and with the name in lower
 * case.
 */
export function extractSpfLookupMechanisms(record: string): string[] {
  return readSpfTerms(record)
    .filter(isSpfLookupMechanism)
    .map(({ name, rest }) => `${name}${rest}`)
}
