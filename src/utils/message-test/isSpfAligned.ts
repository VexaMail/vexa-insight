import { isRelaxedDomainMatch } from './isRelaxedDomainMatch'

/** Whether SPF passed for a domain that aligns with the header From. */
export function isSpfAligned(
  result: string | null,
  domain: string | null,
  headerFromDomain: string | null,
): boolean {
  return (
    result === 'pass' &&
    domain !== null &&
    headerFromDomain !== null &&
    isRelaxedDomainMatch(domain, headerFromDomain)
  )
}
