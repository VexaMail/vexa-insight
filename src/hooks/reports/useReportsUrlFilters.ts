'use client'

import type { ReportsTableAction } from '@/types/reports'
import { useState, type Dispatch } from 'react'

/**
 * Follows `org` and `domain` when the URL changes without a remount, as on
 * browser Back or a click on the navigation link of the open page.
 */
export function useReportsUrlFilters(
  searchParams: Pick<URLSearchParams, 'get'>,
  dispatch: Dispatch<ReportsTableAction>,
): void {
  const org = searchParams.get('org') ?? ''
  const domain = searchParams.get('domain') ?? ''
  const [previous, setPrevious] = useState({ org, domain })
  if (previous.org === org && previous.domain === domain) return
  setPrevious({ org, domain })
  dispatch({ type: 'SET_FILTER_ORG', payload: org })
  dispatch({ type: 'SET_FILTER_DOMAIN', payload: domain })
}
