import { forensicReports } from '@/lib/db'
import type { SQL } from 'drizzle-orm'
import { eq, or, sql } from 'drizzle-orm'

/**
 * Failure reports about a domain or any of its subdomains. The suffix is
 * compared as text, since `_` in a name is a wildcard to LIKE.
 */
export function forensicDomainScope(domain: string): SQL | undefined {
  const suffix = `.${domain}`
  return or(
    eq(forensicReports.reportedDomain, domain),
    sql`substr(${forensicReports.reportedDomain}, ${-suffix.length}) = ${suffix}`,
  )
}
