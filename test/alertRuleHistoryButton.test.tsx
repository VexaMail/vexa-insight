// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AlertRuleHistoryButton } from '../src/components/settings/AlertRuleHistoryButton'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(),
}))

const RULE = {
  id: 7,
  name: 'New senders',
  kind: 'new_source' as const,
  domainName: null,
  threshold: 10,
  windowDays: 7,
  minMessages: 100,
  enabled: true,
  lastFiredAt: null,
}

function open(status: number, body: unknown) {
  const fetchMock = vi.fn(async (_path: string) =>
    Promise.resolve(Response.json(body, { status })),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(<AlertRuleHistoryButton rule={RULE} />)
  expect(fetchMock).not.toHaveBeenCalled()
  fireEvent.click(
    screen.getByRole('button', { name: 'Show the firings of New senders' }),
  )
  return fetchMock
}

describe('AlertRuleHistoryButton', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('loads the firings when opened and links each address', async () => {
    const fetchMock = open(200, {
      data: [
        {
          id: 1,
          firedAt: 1_797_760_380,
          matches: [
            {
              domain: 'example.com',
              ip: '2001:db8::1',
              firstReportDate: '2026-12-17',
              messages: 1200,
              currentRate: 25,
            },
          ],
        },
      ],
    })
    const link = await screen.findByRole('link', { name: '2001:db8::1' })
    expect(link.getAttribute('href')).toBe('/ips/2001%3Adb8%3A%3A1')
    expect(
      screen.getByText(
        '25% DMARC pass, first report 2026-12-17, 1,200 messages',
      ),
    ).toBeTruthy()
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/api/v1/admin/alert-rules/7/firings',
    )
  })

  it('says when the rule never fired', async () => {
    open(200, { data: [] })
    expect(await screen.findByText('No firing stored')).toBeTruthy()
  })

  it('shows why the history could not be loaded', async () => {
    open(404, { error: { message: 'No rule with this id' } })
    expect(await screen.findByText('No rule with this id')).toBeTruthy()
  })
})
