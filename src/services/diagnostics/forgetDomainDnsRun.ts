import type { DiagnosticsCacheHolder } from '@/types/diagnostics'

/** Drops every remembered DNS answer of a domain, so the next run is live. */
export function forgetDomainDnsRun(domainName: string): void {
  const cache = (globalThis as DiagnosticsCacheHolder).__vexaDiagnosticsCache
  for (const key of cache?.keys() ?? []) {
    if (key.endsWith(`:${domainName}`)) cache?.delete(key)
  }
}
