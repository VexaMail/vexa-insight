export type IpDomainAggregateRow = {
  domainId: number
  domain: string
  messageCount: number
  firstSeenAt: number | null
  lastSeenAt: number | null
}
