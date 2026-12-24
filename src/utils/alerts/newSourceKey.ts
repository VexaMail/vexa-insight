/** Identifies an address of one domain among a rule's firings. */
export function newSourceKey(domain: string, ip: string): string {
  return `${domain} ${ip}`
}
