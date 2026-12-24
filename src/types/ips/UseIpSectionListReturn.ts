export type UseIpSectionListReturn<Row, Query> = {
  rows: Row[]
  query: Query
  isLoading: boolean
  /** The last request failed; the list may be incomplete. */
  hasFailed: boolean
  hasMore: boolean
  handleQueryChange: (query: Query) => void
  handleLoadMore: () => Promise<void>
}
