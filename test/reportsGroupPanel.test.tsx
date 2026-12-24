// @vitest-environment jsdom
import { ReportsGroupPanel } from '@/components/reports'
import type { ReportsGroupRow } from '@/types/reports'
import {
  buildReportsViewTabs,
  describeReportsFilter,
  parseReportsView,
  reportsGroupHref,
} from '@/utils/reports'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

const ROW: ReportsGroupRow = {
  key: 'test-org',
  label: 'test-org',
  detail: null,
  messages: 30,
  passingMessages: 15,
  sources: 2,
  hostname: null,
  countryCode: null,
}

describe('reports views', () => {
  it('falls back to the list for an unknown view', () => {
    expect(parseReportsView('host')).toBe('host')
    expect(parseReportsView('nope')).toBe('list')
    expect(parseReportsView(['host'])).toBe('list')
  })

  it('keeps the filters when changing view', () => {
    const tabs = buildReportsViewTabs({
      view: 'host',
      days: '7',
      domain: 'example.com',
    })
    expect(tabs[0]?.href).toBe('/reports?days=7&domain=example.com')
    const country = tabs.find((tab) => tab.key === 'country')?.href ?? ''
    expect(new URLSearchParams(country.split('?')[1]).get('view')).toBe(
      'country',
    )
    expect(country).toContain('domain=example.com')
  })

  it('opens the address, or the reports of the receiver', () => {
    const params = { view: 'receiver', days: '7' }
    expect(reportsGroupHref('source', '2001:db8::1', params)).toBe(
      '/ips/2001%3Adb8%3A%3A1',
    )
    expect(reportsGroupHref('receiver', 'A & B', params)).toBe(
      '/reports?days=7&org=A+%26+B',
    )
    expect(reportsGroupHref('country', 'ES', params)).toBeNull()
    expect(reportsGroupHref('source', null, params)).toBeNull()
  })

  it('names the filters it is under', () => {
    expect(
      describeReportsFilter('last 7 days', {
        domain: 'example.com',
        org: 'test-org',
      }),
    ).toBe('last 7 days, example.com only, reported by test-org')
  })
})

describe('ReportsGroupPanel', () => {
  it('links each receiver and says how much of its mail passed', () => {
    render(
      <ReportsGroupPanel
        group="receiver"
        rows={[ROW]}
        windowLabel="last 7 days"
        searchParams={{ view: 'receiver' }}
      />,
    )
    const links = screen.getAllByRole('link', { name: /test-org/ })
    expect(links[0]?.getAttribute('href')).toBe('/reports?org=test-org')
    expect(screen.getAllByText(/50\.0%/).length).toBeGreaterThan(0)
  })

  it('says how many groups it left out', () => {
    const rows = Array.from({ length: 60 }, (_, index) => ({
      ...ROW,
      key: `org-${String(index)}`,
      label: `org-${String(index)}`,
    }))
    render(
      <ReportsGroupPanel
        group="receiver"
        rows={rows}
        windowLabel="last 7 days"
        searchParams={{}}
      />,
    )
    expect(
      screen.getByText(/Showing the 50 with most messages of/),
    ).toBeTruthy()
  })

  it('says when the window has no messages', () => {
    render(
      <ReportsGroupPanel
        group="host"
        rows={[]}
        windowLabel="last 7 days"
        searchParams={{}}
      />,
    )
    expect(
      screen.getByText('No messages reported in this window.'),
    ).toBeTruthy()
  })
})
