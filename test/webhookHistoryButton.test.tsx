// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WebhookHistoryButton } from '../src/components/settings/WebhookHistoryButton'

const ENDPOINT = {
  id: 7,
  name: 'Ops',
  url: 'https://hooks.example.com/7',
  enabled: true,
  events: ['test.ping'],
  secret: null,
  lastDispatchAt: null,
  lastStatus: null,
  lastError: null,
  lastAttempts: null,
}

function open(status: number, body: unknown) {
  const fetchMock = vi.fn(async (_path: string) =>
    Promise.resolve(Response.json(body, { status })),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(<WebhookHistoryButton endpoint={ENDPOINT} />)
  expect(fetchMock).not.toHaveBeenCalled()
  fireEvent.click(
    screen.getByRole('button', { name: 'Show the deliveries of Ops' }),
  )
  return fetchMock
}

describe('WebhookHistoryButton', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('loads and lists the deliveries when it is opened', async () => {
    const delivery = { deliveredAt: '2026-12-01T10:00:00.000Z' }
    const fetchMock = open(200, {
      data: [
        {
          ...delivery,
          id: 2,
          event: 'ingest.failed',
          status: 'error',
          error: 'TIMEOUT',
          attempts: 4,
        },
        {
          ...delivery,
          id: 1,
          event: 'test.ping',
          status: '204',
          error: null,
          attempts: 1,
        },
      ],
    })
    const rows = await screen.findAllByRole('listitem')
    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/api/v1/admin/webhooks/7/deliveries',
    )
    expect(rows).toHaveLength(2)
    const [failed, passed] = rows as [HTMLElement, HTMLElement]
    expect(within(failed).getByText('ingest.failed')).toBeTruthy()
    expect(within(failed).getByText('TIMEOUT')).toBeTruthy()
    expect(failed.textContent).toContain('4 attempts')
    expect(within(passed).getByText('HTTP 204')).toBeTruthy()
  })

  it('says when nothing was sent yet', async () => {
    open(200, { data: [] })
    expect(await screen.findByText('No delivery yet')).toBeTruthy()
  })

  it('shows why the history could not be loaded', async () => {
    open(404, { error: { message: 'No endpoint with this id' } })
    expect(await screen.findByText('No endpoint with this id')).toBeTruthy()
  })
})
