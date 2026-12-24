// @vitest-environment jsdom
import { IpAddressLink } from '@/components/ips'
import { Breadcrumbs } from '@/components/ui'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSourceFilterParams } from '../src/hooks/domains/useSourceFilterParams'
import { useCommandPalette } from '../src/hooks/shell/useCommandPalette'

const nav = vi.hoisted(() => ({ push: vi.fn(), pathname: '/', query: '' }))
vi.mock('next/navigation', () => ({
  usePathname: () => nav.pathname,
  useRouter: () => ({ push: nav.push }),
  useSearchParams: () => new URLSearchParams(nav.query),
}))

function Palette() {
  const { go } = useCommandPalette()
  return (
    <button
      onClick={() => {
        go('/reports')
      }}
    >
      Go
    </button>
  )
}

function SourcesWindow({ value }: Readonly<{ value: string }>) {
  const { setDays } = useSourceFilterParams()
  return (
    <button
      onClick={() => {
        setDays(value)
      }}
    >
      Window
    </button>
  )
}

const hrefs = () =>
  screen.getAllByRole('link').map((link) => link.getAttribute('href'))

describe('console links', () => {
  beforeEach(() => {
    nav.push.mockReset()
    nav.pathname = '/reports/5'
    nav.query = 'days=7&domain=example.com'
  })
  afterEach(cleanup)

  it('open with the range of the current page', () => {
    render(<IpAddressLink ip="203.0.113.9" ipAsLink />)
    expect(hrefs()).toEqual(['/ips/203.0.113.9?days=7'])
  })

  it('return from a report to the same filtered list', () => {
    render(<Breadcrumbs />)
    expect(hrefs()).toEqual(['/?days=7', '/reports?days=7&domain=example.com'])
  })

  it('keep the filters when a page is opened from code', () => {
    render(<Palette />)
    fireEvent.click(screen.getByText('Go'))
    expect(nav.push).toHaveBeenCalledWith('/reports?days=7&domain=example.com')
  })

  it.each([
    { value: '90', days: '90' },
    { value: '0', days: '9999' },
  ])('replace a custom range by the window $value', ({ value, days }) => {
    nav.pathname = '/domains/example.com'
    nav.query = 'days=custom&from=2026-10-01&to=2026-10-15'
    render(<SourcesWindow value={value} />)
    fireEvent.click(screen.getByText('Window'))
    expect(nav.push).toHaveBeenCalledWith(
      `/domains/example.com?days=${days}&tab=sources`,
      { scroll: false },
    )
  })
})
