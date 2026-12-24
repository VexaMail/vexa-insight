'use client'

import type { ApiData } from '@/types/http'
import type {
  FetchReportsParams,
  PaginatedReports,
  ReportsTableAction,
} from '@/types/reports'
import { buildReportsQuery } from '@/utils/reports'
import { useEffect, type Dispatch } from 'react'

/**
 * Fetches a page of reports into the reducer whenever the query
 * changes; the answer to a query that was replaced meanwhile is dropped.
 */
export function useReportsFetch(
  dispatch: Dispatch<ReportsTableAction>,
  params: FetchReportsParams,
): void {
  useEffect(() => {
    const ctrl = new AbortController()
    const run = async () => {
      dispatch({ type: 'FETCH_START' })
      try {
        const res = await fetch(
          `/api/v1/reports?${buildReportsQuery(params)}`,
          { signal: ctrl.signal },
        )
        if (!res.ok) throw new Error(`HTTP ${String(res.status)}`)
        const json = (await res.json()) as ApiData<PaginatedReports>
        if (ctrl.signal.aborted) return
        dispatch({ type: 'FETCH_RESULT', payload: json.data })
      } catch {
        if (!ctrl.signal.aborted) {
          dispatch({ type: 'FETCH_RESULT', payload: null })
        }
      } finally {
        if (!ctrl.signal.aborted) dispatch({ type: 'FETCH_END' })
      }
    }
    void run()

    return () => {
      ctrl.abort()
    }
  }, [dispatch, params])
}
