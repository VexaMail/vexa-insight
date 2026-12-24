import { domains, getDb } from '@/lib/db'

/** The monitored domains that sit under a domain, which have pages of their own. */
export function listMonitoredSubdomains(domain: string): string[] {
  return getDb()
    .select({ name: domains.name })
    .from(domains)
    .all()
    .map((row) => row.name)
    .filter((name) => name.endsWith(`.${domain}`))
}
