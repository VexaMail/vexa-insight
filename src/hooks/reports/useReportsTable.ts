'use client'

import { useDateFilterParams } from '@/hooks/useDateFilterParams'
import type {
  UseReportsTableParams,
  UseReportsTableReturn,
} from '@/types/reports'
import { initialReportsTableState } from '@/utils/reports'
import { useSearchParams } from 'next/navigation'
import { useReducer } from 'react'
import { reducer } from './reportsReducer'
import { useReportsDatePagination } from './useReportsDatePagination'
import { useReportsFetch } from './useReportsFetch'
import { useReportsFetchParams } from './useReportsFetchParams'
import { useReportsFilterOptions } from './useReportsFilterOptions'
import { useReportsUrlFilters } from './useReportsUrlFilters'
import { useUrlParamUpdater } from './useUrlParamUpdater'

export function useReportsTable({
  domainId,
}: UseReportsTableParams): UseReportsTableReturn {
  const searchParams = useSearchParams()
  const [state, dispatch] = useReducer(
    reducer,
    searchParams,
    initialReportsTableState,
  )
  const dashboardDates = useDateFilterParams()
  // A domain page has no date filter and lists all of the domain's reports.
  const dateFilterParams = domainId ? '' : dashboardDates
  useReportsDatePagination(dateFilterParams, dispatch)
  useReportsUrlFilters(searchParams, dispatch)
  const updateUrlParams = useUrlParamUpdater()

  const fetchParams = useReportsFetchParams(state, dateFilterParams, domainId)
  useReportsFetch(dispatch, fetchParams)

  const { orgOptions, domainOptions } = useReportsFilterOptions(
    dateFilterParams,
    domainId,
  )

  return {
    state,
    dispatch,
    orgOptions,
    domainOptions,
    updateUrlParams,
    isDated: dateFilterParams !== '',
  }
}
