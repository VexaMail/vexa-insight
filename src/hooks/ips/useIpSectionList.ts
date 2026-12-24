'use client'

import type {
  UseIpSectionListParams,
  UseIpSectionListReturn,
} from '@/types/ips'
import { appendUniqueRows } from '@/utils/ips'
import { useState } from 'react'
import { useLatestRequest } from './useLatestRequest'

/**
 * Paging, searching and sorting of one IP detail list. Every query change
 * refetches from the server, because the filters apply to the whole dataset and
 * not only to the rows already loaded.
 */
export function useIpSectionList<Row, Query>({
  initialRows,
  filterKey,
  pageSize,
  defaultQuery,
  keyOf,
  fetchPage,
}: UseIpSectionListParams<Row, Query>): UseIpSectionListReturn<Row, Query> {
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  const [rows, setRows] = useState<Row[]>(initialRows)
  const [query, setQuery] = useState<Query>(defaultQuery)
  const [isLoading, setIsLoading] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)
  const [hasMore, setHasMore] = useState(initialRows.length === pageSize)

  if (prevFilterKey !== filterKey) {
    setPrevFilterKey(filterKey)
    setRows(initialRows)
    setQuery(defaultQuery)
    setHasMore(initialRows.length === pageSize)
    setIsLoading(false)
    setHasFailed(false)
  }

  const startRequest = useLatestRequest(filterKey)
  const load = async (offset: number, by: Query, kept: Row[]) => {
    const isLatest = startRequest()
    setIsLoading(true)
    setHasFailed(false)
    const page = await fetchPage(offset, by).catch(() => null)
    if (!isLatest()) return
    setIsLoading(false)
    setHasFailed(page === null)
    setRows(page === null ? kept : appendUniqueRows(kept, page, keyOf))
    // After a failure, "load more" stays as the way to try again.
    if (page !== null) setHasMore(page.length === pageSize)
  }

  const handleQueryChange = (next: Query): void => {
    setQuery(next)
    void load(0, next, [])
  }

  const handleLoadMore = async (): Promise<void> =>
    load(rows.length, query, rows)

  return {
    rows,
    query,
    isLoading,
    hasFailed,
    hasMore,
    handleQueryChange,
    handleLoadMore,
  }
}
