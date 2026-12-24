import type { SpfAuthResult } from '@/types/dmarc'
import { lowerTrim } from './lowerTrim'
import { normalizeSpfAuthResult } from './normalizeSpfAuthResult'
import { readUnknownField } from './readUnknownField'

/**
 * The SPF result of a record. RFC 7489 allows several `spf` elements; the
 * `mfrom` one is what DMARC evaluates, so it wins, else one that passed, else
 * the first.
 */
export function readSpfResult(rawSpf: unknown): SpfAuthResult {
  const entries: unknown[] = Array.isArray(rawSpf) ? rawSpf : [rawSpf]
  const checks = entries
    .filter((entry) => typeof entry === 'object' && entry !== null)
    .map((entry) => ({
      scope: lowerTrim(readUnknownField(entry, 'scope')),
      result: normalizeSpfAuthResult(readUnknownField(entry, 'result')),
    }))
  const chosen =
    checks.find((check) => check.scope === 'mfrom') ??
    checks.find((check) => check.result === 'pass') ??
    checks[0]
  return chosen?.result ?? 'none'
}
