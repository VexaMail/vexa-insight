import type { IpLogRow } from '@/types/IpLogRow'
import type { IpLogsQuery } from './IpLogsQuery'

export type UseIpEventLogsReturn = {
  logs: IpLogRow[]
  query: IpLogsQuery
  isLoading: boolean
  /** The last request failed; the list may be incomplete. */
  hasFailed: boolean
  hasMore: boolean
  handleQueryChange: (query: IpLogsQuery) => void
  handleLoadMore: () => Promise<void>
}
