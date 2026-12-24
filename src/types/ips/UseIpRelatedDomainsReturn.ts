import type { IpRelatedDomainRow } from '@/types/IpRelatedDomainRow'
import type { IpDomainsQuery } from './IpDomainsQuery'

export type UseIpRelatedDomainsReturn = {
  domains: IpRelatedDomainRow[]
  query: IpDomainsQuery
  isLoading: boolean
  /** The last request failed; the list may be incomplete. */
  hasFailed: boolean
  hasMore: boolean
  handleQueryChange: (query: IpDomainsQuery) => void
  handleLoadMore: () => Promise<void>
}
