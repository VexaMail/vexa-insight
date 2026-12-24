// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import ReportsTable from '../src/components/reports/ReportsTable'

const url = vi.hoisted(() => ({ query: '' }))
vi.mock('@/hooks/useDateFilterParams', () => ({
  useDateFilterParams: () => 'days=30',
}))
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(url.query),
  useRouter: () => ({ replace: vi.fn(), push: vi.fn() }),
}))

const request = vi.fn(async (_input: string) => Promise.resolve(new Response()))
const answer = (status: number) => {
  request.mockImplementation(async (input) => {
    const isList = new URL(input, 'https://example.com').pathname.endsWith(
      '/reports',
    )
    const page = { items: [], total: 0, page: 1, pageSize: 25 }
    return Promise.resolve(
      isList && status !== 200
        ? Response.json({ error: { code: 'INTERNAL' } }, { status })
        : Response.json({ data: isList ? page : [] }),
    )
  })
}
const listRequests = () =>
  request.mock.calls
    .map(([input]) => input)
    .filter((input) => input.includes('/reports?'))

beforeEach(() => {
  url.query = ''
  request.mockReset()
  vi.stubGlobal('fetch', request)
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('says that the request failed instead of that there are no reports', async () => {
  answer(500)
  render(<ReportsTable />)
  expect(await screen.findByText(/could not be loaded/)).toBeDefined()
  expect(screen.queryByText(/No reports/)).toBeNull()
  // The filters stay, so a request that fails can be changed.
  expect(screen.getByPlaceholderText(/search by report id/i)).toBeDefined()
})

it('names the period when the date range is what leaves the list empty', async () => {
  answer(200)
  render(<ReportsTable />)
  expect(await screen.findByText(/No reports in this period/)).toBeDefined()
})

it('lists all the reports of a domain, whatever the dashboard dates', async () => {
  answer(200)
  render(<ReportsTable domainId={7} domainName="example.com" />)
  expect(await screen.findByText(/No reports yet/)).toBeDefined()
  expect(request.mock.calls.some(([input]) => input.includes('days='))).toBe(
    false,
  )
})

it('follows the filters of the URL when it changes without a remount', async () => {
  answer(200)
  url.query = 'org=example.net'
  const { rerender } = render(<ReportsTable />)
  await waitFor(() => {
    expect(listRequests().at(-1)).toContain('org=example.net')
  })
  url.query = ''
  rerender(<ReportsTable />)
  await waitFor(() => {
    expect(listRequests().at(-1)).not.toContain('org=')
  })
})
