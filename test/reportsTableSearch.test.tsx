// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import ReportsTable from '../src/components/reports/ReportsTable'

vi.mock('@/hooks/useDateFilterParams', () => ({
  useDateFilterParams: () => 'days=30',
}))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const report = {
  id: 1,
  reportId: 'report-one',
  orgName: 'example.net',
  beginDate: 1_790_000_000,
  endDate: 1_790_086_400,
  sourceEmail: null,
  ingestedAt: new Date(0),
}

/** The API: one report, or none for a search it does not match. */
const request = vi.fn(async (input: string) => {
  const url = new URL(input, 'https://example.com')
  const search = url.searchParams.get('search') ?? ''
  const items = report.reportId.includes(search) ? [report] : []
  const page = { items, total: items.length, page: 1, pageSize: 25 }
  const data = url.pathname === '/api/v1/reports' ? page : []
  return Promise.resolve({
    ok: true,
    json: async () => Promise.resolve({ data }),
  })
})

beforeEach(() => {
  request.mockClear()
  vi.stubGlobal('fetch', request)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('asks the server for the search and keeps the box when nothing matches', async () => {
  render(<ReportsTable />)
  const box = await screen.findByPlaceholderText(/search by report id/i)

  fireEvent.change(box, { target: { value: 'absent' } })
  await waitFor(() => {
    expect(screen.queryAllByText('report-one')).toHaveLength(0)
  })
  const urls = request.mock.calls.map(([input]) => input)
  expect(urls.some((url) => url.includes('search=absent'))).toBe(true)
  expect(
    urls.every(
      (url) =>
        !url.includes('/reports?') || url.includes('sort=beginDate&dir=desc'),
    ),
  ).toBe(true)
  expect(screen.getAllByText('No results found.').length).toBeGreaterThan(0)

  fireEvent.change(box, { target: { value: '' } })
  await waitFor(() => {
    expect(screen.queryAllByText('No results found.')).toHaveLength(0)
  })
  // The same input, still mounted: clearing the search never drops the toolbar.
  expect(document.body.contains(box)).toBe(true)
})
