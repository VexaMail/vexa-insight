export type ReportsExportMenuProps = {
  readonly search: string
  readonly org: string
  readonly domain: string
  /** Set on a domain's page, where the list covers all dates. */
  readonly domainName: string | undefined
}
