// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { SpfSenderCheck } from '../src/components/diagnostics/spf/SpfSenderCheck'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const domain = 'example.com'

function answerWith(body: unknown) {
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(Response.json(body))
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function check(ip: string) {
  render(<SpfSenderCheck domain={domain} domainId={7} />)
  fireEvent.change(screen.getByLabelText('Sending IP address'), {
    target: { value: ip },
  })
  fireEvent.click(screen.getByRole('button', { name: 'Check sender' }))
}

describe('SpfSenderCheck', () => {
  it('sends only the filled fields and lists what the check read', async () => {
    const fetchMock = answerWith({
      data: {
        domain,
        identity: {
          ip: '192.0.2.9',
          sender: 'postmaster@example.com',
          helo: domain,
        },
        result: 'permerror',
        reason: 'gone.example.net has no SPF record',
        lookupCount: 1,
        lookupLimit: 10,
        voidLookups: ['gone.example.net'],
        voidLookupLimit: 2,
        steps: [
          {
            domain,
            depth: 0,
            term: 'ip4:192.0.2.1',
            matched: false,
          },
          {
            domain,
            depth: 0,
            term: 'include:gone.example.net',
            matched: null,
          },
        ],
      },
    })

    check(' 192.0.2.9 ')

    expect(await screen.findByText('permerror')).toBeDefined()
    const [url, init] = fetchMock.mock.calls[0] ?? []
    expect(url).toBe('/api/v1/domains/7/dns/spf-evaluation')
    expect(init?.body).toBe(JSON.stringify({ ip: '192.0.2.9' }))
    expect(
      screen.getByText('Reason: gone.example.net has no SPF record'),
    ).toBeDefined()
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual([
      'ip4:192.0.2.1 in example.comNo match',
      'include:gone.example.net in example.comStopped here',
    ])
  })

  it('shows why the server refused the check', async () => {
    answerWith({ error: { message: 'ip must be an IPv4 or IPv6 address' } })

    check('not-an-address')

    expect((await screen.findByRole('alert')).textContent).toBe(
      'ip must be an IPv4 or IPv6 address',
    )
  })
})
