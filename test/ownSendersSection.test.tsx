// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { OwnSendersSection } from '../src/components/settings/OwnSendersSection'

const PATH = '/api/v1/admin/own-senders'
const RELAY = { id: 3, name: 'Office relay', addresses: ['192.0.2.10'] }

function open(items: unknown[], saved: () => Response) {
  const fetchMock = vi.fn(async (_path: string, init?: RequestInit) =>
    Promise.resolve(
      (init?.method ?? 'GET') === 'GET'
        ? Response.json({ data: items })
        : saved(),
    ),
  )
  vi.stubGlobal('fetch', fetchMock)
  render(<OwnSendersSection />)
  return () =>
    fetchMock.mock.calls
      .filter(([, init]) => (init?.method ?? 'GET') !== 'GET')
      .map(([path, init]) => ({
        path,
        method: init?.method,
        body:
          typeof init?.body === 'string'
            ? (JSON.parse(init.body) as unknown)
            : null,
      }))
}

const type = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}
const save = () => {
  fireEvent.click(screen.getByRole('button', { name: 'Save' }))
}

describe('OwnSendersSection', () => {
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('sends one entry per line and shows why the API refused it', async () => {
    const message = 'Not an IP address or CIDR range: mail'
    const writes = open([], () =>
      Response.json({ error: { message } }, { status: 400 }),
    )
    await screen.findByText('No server named yet')
    fireEvent.click(screen.getByRole('button', { name: 'Add server' }))
    type('Name', ' Relay ')
    type('Addresses', '192.0.2.10\n\n 2001:db8::/64, mail\n192.0.2.10')
    save()
    expect(await screen.findByText(message)).toBeTruthy()
    expect(writes()).toEqual([
      {
        path: PATH,
        method: 'POST',
        body: {
          name: 'Relay',
          addresses: ['192.0.2.10', '2001:db8::/64', 'mail'],
        },
      },
    ])
  })

  it('edits and deletes a listed server', async () => {
    const writes = open([RELAY], () => Response.json({ data: { id: 3 } }))
    fireEvent.click(
      await screen.findByRole('button', { name: 'Edit Office relay' }),
    )
    type('Name', 'Main relay')
    save()
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
    fireEvent.click(screen.getByRole('button', { name: 'Delete Office relay' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))
    expect(await screen.findByText('Deleted Office relay.')).toBeTruthy()
    expect(writes()).toEqual([
      {
        path: `${PATH}/3`,
        method: 'PATCH',
        body: { name: 'Main relay', addresses: RELAY.addresses },
      },
      { path: `${PATH}/3`, method: 'DELETE', body: null },
    ])
  })
})
