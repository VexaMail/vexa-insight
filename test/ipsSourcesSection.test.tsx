import { IpsSourcesSection } from '@/components/ips'
import { IPS_TABLE_MAX_ROWS } from '@/constants/ips'
import { filterSourcesByText, readSearchText } from '@/utils/ips'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { makeIpSourceRow } from './setup/makeIpSourceRow'

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => '/ips',
}))

const many = Array.from({ length: IPS_TABLE_MAX_ROWS + 5 }, (_, i) =>
  makeIpSourceRow({ ip: `198.18.${String(i >> 8)}.${String(i & 255)}` }),
)

const markup = (sources: typeof many, search = '') =>
  renderToStaticMarkup(
    <IpsSourcesSection
      sources={sources}
      searchParams={{ days: '30', cause: 'failing', q: search }}
    />,
  )

describe('IpsSourcesSection', () => {
  it('offers no server search while the table holds every source', () => {
    expect(markup(many.slice(0, IPS_TABLE_MAX_ROWS))).not.toContain('<form')
  })

  it('says the table holds a part, and searches with the same filters', () => {
    const html = markup(many)
    expect(html).toContain('the 2,000 busiest of 2,005 sources')
    expect(html).toContain('name="days" value="30"')
    expect(html).toContain('name="cause" value="failing"')
  })

  it('keeps the search in reach when nothing matches it', () => {
    const html = markup(many, 'nowhere.example')
    expect(html).toContain('Sources that match “nowhere.example”: 0')
    expect(html).toContain('value="nowhere.example"')
  })
})

describe('filterSourcesByText', () => {
  const rows = [
    makeIpSourceRow({ ip: '192.0.2.1', hostname: 'Mail.example.com' }),
    makeIpSourceRow({
      ip: '192.0.2.2',
      hostname: null,
      sender: {
        name: 'SendGrid',
        category: 'email-service',
        matchedOn: 'dkim',
      },
    }),
  ]
  const ips = (text: string) =>
    filterSourcesByText(rows, text).map((row) => row.ip)

  it('looks at the address, the hostname and the sender', () => {
    expect(ips('0.2.1')).toEqual(['192.0.2.1'])
    expect(ips('mail.EXAMPLE')).toEqual(['192.0.2.1'])
    expect(ips('sendgrid')).toEqual(['192.0.2.2'])
    expect(ips('')).toHaveLength(2)
    expect(ips('nothing')).toEqual([])
  })

  it('reads the first search parameter, trimmed', () => {
    expect(readSearchText([' a ', 'b'])).toBe('a')
    expect(readSearchText(undefined)).toBe('')
  })
})
