/** Domain after the last `@`, or null when there is no local part or domain. */
export function domainOfAddress(address: string): string | null {
  const at = address.lastIndexOf('@')
  if (at <= 0 || at === address.length - 1) return null
  return address.slice(at + 1)
}
