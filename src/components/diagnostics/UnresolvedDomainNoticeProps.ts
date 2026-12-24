export type UnresolvedDomainNoticeProps = {
  readonly domain: string
  /** Hostnames whose lookup failed; empty when only the NS answer is missing. */
  readonly failedHosts: readonly string[]
}
