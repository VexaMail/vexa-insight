import { DATE_RANGE_DAYS } from '@/types/filters'
import { parseSourceDays } from '@/utils/domains'
import { withGlobalFilters } from '@/utils/filters'
import { describeReportsWindow } from '@/utils/reports'
import { describe, expect, it } from 'vitest'

const CUSTOM = 'days=custom&from=2026-10-01&to=2026-10-15'

describe('withGlobalFilters', () => {
  it.each([
    {
      label: 'adds the range',
      href: '/ips/203.0.113.9',
      current: 'days=7',
      expected: '/ips/203.0.113.9?days=7',
    },
    {
      label: 'adds all of a custom range',
      href: '/issues',
      current: CUSTOM,
      expected: `/issues?${CUSTOM}`,
    },
    {
      label: 'keeps the query and the fragment of the link',
      href: '/diagnostics/example.com?tab=dns#spf',
      current: 'days=7',
      expected: '/diagnostics/example.com?tab=dns&days=7#spf',
    },
    {
      label: 'never mixes two ranges',
      href: '/domains/example.com?days=90',
      current: CUSTOM,
      expected: '/domains/example.com?days=90',
    },
    {
      label: 'carries the domain to the reports',
      href: '/reports',
      current: 'domain=example.com&days=7',
      expected: '/reports?days=7&domain=example.com',
    },
    {
      label: 'carries the domain through a report',
      href: '/reports/5?fromDomain=example.com',
      current: 'domain=example.com',
      expected: '/reports/5?fromDomain=example.com&domain=example.com',
    },
    {
      label: 'leaves the domain out where nothing reads it',
      href: '/ips',
      current: 'domain=example.com&days=7',
      expected: '/ips?days=7',
    },
    {
      label: 'keeps the domain a link names',
      href: '/reports?domain=example.org',
      current: 'domain=example.com',
      expected: '/reports?domain=example.org',
    },
    {
      label: 'leaves other parameters behind',
      href: '/ips',
      current: 'tab=dns&cause=unknown',
      expected: '/ips',
    },
  ])('$label', ({ href, current, expected }) => {
    expect(withGlobalFilters(href, new URLSearchParams(current))).toBe(expected)
  })

  it.each([
    'https://example.com/reports',
    '//example.com/reports',
    '/api/v1/sources',
    '/docs',
    '#ai',
  ])('leaves %s as it is', (href) => {
    expect(withGlobalFilters(href, new URLSearchParams('days=7'))).toBe(href)
  })
})

describe('a range opened on another page', () => {
  it('is a choice of the domain page too, all time being all reports', () => {
    const kept = DATE_RANGE_DAYS.map((days) => parseSourceDays(String(days)))
    expect(kept).toEqual([2, 7, 30, 90, 365, undefined])
  })

  it('is called all time instead of 9999 days', () => {
    expect(describeReportsWindow(9999, undefined, undefined)).toBe('all time')
    expect(describeReportsWindow(90, undefined, undefined)).toBe('last 90 days')
  })
})
