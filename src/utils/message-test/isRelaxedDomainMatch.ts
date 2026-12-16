/**
 * Whether two domains are equal or one is a parent of the other, the subset
 * of DMARC relaxed alignment that holds without a public suffix list. Sibling
 * subdomains of one organisational domain are not matched; the trusted
 * receiver's DMARC verdict remains the authority for those.
 */
export function isRelaxedDomainMatch(a: string, b: string): boolean {
  if (a === '' || b === '') return false
  return a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`)
}
