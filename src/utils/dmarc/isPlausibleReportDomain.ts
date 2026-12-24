/**
 * Whether a reported domain has the form of a DNS name, not of an address.
 * Underscores and internationalised names are in real use.
 */
export function isPlausibleReportDomain(domain: string): boolean {
  const labels = domain.replace(/\.$/, '').split('.')
  return (
    labels.every((label) => /^[\p{L}\p{M}\p{N}_-]{1,63}$/u.test(label)) &&
    !/^\d+$/.test(labels.at(-1) ?? '')
  )
}
