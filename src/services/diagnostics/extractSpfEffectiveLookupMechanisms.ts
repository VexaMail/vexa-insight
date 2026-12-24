import { extractSpfLookupMechanisms } from './extractSpfLookupMechanisms'
import { hasSpfAllMechanism } from './hasSpfAllMechanism'
import { truncateSpfAfterAll } from './truncateSpfAfterAll'

/**
 * The lookup mechanisms a receiver will actually evaluate.
 *
 * Same as `extractSpfLookupMechanisms`, minus what RFC 7208 requires be
 * ignored when the record has an `all` mechanism: the mechanisms after it
 * (section 5.1) and any `redirect=` modifier, wherever it stands (section
 * 6.1). An ignored term is never evaluated, so it issues no DNS query and does
 * not count toward the 10-lookup limit.
 */
export function extractSpfEffectiveLookupMechanisms(record: string): string[] {
  const mechanisms = extractSpfLookupMechanisms(truncateSpfAfterAll(record))
  if (!hasSpfAllMechanism(record)) return mechanisms
  return mechanisms.filter((term) => !term.startsWith('redirect='))
}
