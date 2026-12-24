import { expect, it } from 'vitest'
import { isLoopbackRequest } from '../src/services/install/isLoopbackRequest'

const requestAt = (origin: string, headers: Record<string, string> = {}) =>
  new Request(`${origin}/api/install`, { method: 'POST', headers })

it.each(['http://127.0.0.1:3000', 'http://[::1]:3000', 'http://0.0.0.0:3000'])(
  'lets a server bound to %s be installed through a published port or proxy',
  (origin) => {
    expect(
      isLoopbackRequest(requestAt(origin, { host: 'dmarc.example.com' })),
    ).toBe(true)
  },
)

it('is not opened by client headers on a specific non-loopback address', () => {
  const headers = {
    host: '127.0.0.1:3000',
    'x-forwarded-host': 'localhost',
    'x-forwarded-for': '127.0.0.1',
  }
  expect(isLoopbackRequest(requestAt('http://192.0.2.10:3000', headers))).toBe(
    false,
  )
})
