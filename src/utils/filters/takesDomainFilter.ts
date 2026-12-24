/**
 * Whether the domain filter goes along to this path: the reports list, which
 * reads it, and a report, which leads back to it. Anywhere else it would
 * narrow nothing and stay in the address unseen.
 */
export function takesDomainFilter(path: string): boolean {
  return path === '/reports' || path.startsWith('/reports/')
}
