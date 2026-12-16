import type { DkimResultEvidence } from '@/types/message-test'
import { isRelaxedDomainMatch } from './isRelaxedDomainMatch'

/** Whether any DKIM signature passed for a domain aligned with the From. */
export function isDkimAligned(
  results: DkimResultEvidence[],
  headerFromDomain: string | null,
): boolean {
  if (headerFromDomain === null) return false
  return results.some(
    (dkim) =>
      dkim.result === 'pass' &&
      dkim.domain !== null &&
      isRelaxedDomainMatch(dkim.domain, headerFromDomain),
  )
}
