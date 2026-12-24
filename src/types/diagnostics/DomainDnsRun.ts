import type { DnsDiagnostics } from './DnsDiagnostics'

/** One domain's DNS lookups and when they ran. */
export type DomainDnsRun = {
  readonly dns: DnsDiagnostics
  /** Hostnames whose lookup failed, so their records are unknown. */
  readonly failedHosts: readonly string[]
  /** ISO timestamp of the start of the run. */
  readonly checkedAt: string
}
