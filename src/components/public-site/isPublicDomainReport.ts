import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import { isStoredCheck } from './isStoredCheck'
import { isStoredObject } from './isStoredObject'

/** Guards stored data, which is untrusted: only well-formed snapshots are used. */
export function isPublicDomainReport(v: unknown): v is PublicDomainReport {
  return (
    isStoredObject(v) &&
    typeof v.domain === 'string' &&
    typeof v.checkedAt === 'string' &&
    !Number.isNaN(Date.parse(v.checkedAt)) &&
    (v.selector === undefined || typeof v.selector === 'string') &&
    isStoredObject(v.score) &&
    Array.isArray(v.checks) &&
    v.checks.every(isStoredCheck)
  )
}
