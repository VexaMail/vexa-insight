import { normalizeReportDomain } from './normalizeReportDomain'

/**
 * Relaxed DKIM alignment: the signing domain equals the header From domain
 * or is one of its parent domains, whatever the letter case of either.
 */
export function isDkimDomainAligned(
  domain: string,
  headerFrom: string,
): boolean {
  const signer = normalizeReportDomain(domain)
  const from = normalizeReportDomain(headerFrom)
  return (
    signer.length > 0 &&
    from.length > 0 &&
    (signer === from || from.endsWith(`.${signer}`))
  )
}
