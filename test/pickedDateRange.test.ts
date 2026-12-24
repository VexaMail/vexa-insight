// @vitest-environment jsdom

import { useDashboardFilters } from '@/hooks/dashboard'
import { useDateRangeFilterContent } from '@/hooks/filters'
import { describeReportsWindow } from '@/utils/reports'
import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useDashboardFilterInitializer } from '../src/hooks/dashboard/useDashboardFilterInitializer'
import { useDateFilterParams } from '../src/hooks/useDateFilterParams'

const replaceQuery = vi.hoisted(() => vi.fn())
const url = 'days=custom&from=2026-10-01&to=2026-10-07'

vi.mock('@/hooks/filters/useReplaceQuery', () => ({
  useReplaceQuery: () => replaceQuery,
}))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(url),
}))

/** The server parses the URL's dates as UTC midnights. */
const from = new Date('2026-10-01')
const to = new Date('2026-10-07')

describe.each(['America/New_York', 'UTC', 'Pacific/Auckland'])(
  'a picked date range in %s',
  (zone) => {
    beforeEach(() => {
      vi.stubEnv('TZ', zone)
      replaceQuery.mockClear()
      useDashboardFilters.getState().setFilter(30, undefined, undefined)
    })

    afterEach(() => {
      cleanup()
      vi.unstubAllEnvs()
    })

    it('asks the list for the picked days and applies them unchanged', () => {
      const filter = renderHook(() =>
        useDateRangeFilterContent({
          basePath: '/reports',
          currentDays: 30,
          from,
          to,
        }),
      )
      const list = renderHook(() => useDateFilterParams())
      expect(list.result.current).toBe('from=2026-10-01&to=2026-10-07')
      expect(filter.result.current.date?.from?.getDate()).toBe(1)
      expect(filter.result.current.date?.to?.getDate()).toBe(7)

      act(() => {
        filter.result.current.handleApply()
      })
      expect(String(replaceQuery.mock.calls[0]?.[0])).toBe(url)
    })

    it('seeds the overview filters with the picked days', () => {
      renderHook(() => {
        useDashboardFilterInitializer({ days: 30, from, to })
      })
      const list = renderHook(() => useDateFilterParams())
      expect(list.result.current).toBe('from=2026-10-01&to=2026-10-07')
    })

    it('names the picked days', () => {
      expect(describeReportsWindow(30, from, to)).toBe(
        '1 Oct 2026 – 7 Oct 2026',
      )
    })
  },
)
