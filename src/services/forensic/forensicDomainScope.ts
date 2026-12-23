import { forensicReports } from '@/lib/db'
import type { SQL } from 'drizzle-orm'
import { eq, like, or } from 'drizzle-orm'

/** Failure reports about a domain or any of its subdomains. */
export function forensicDomainScope(domain: string): SQL | undefined {
  return or(
    eq(forensicReports.reportedDomain, domain),
    like(forensicReports.reportedDomain, `%.${domain}`),
  )
}
