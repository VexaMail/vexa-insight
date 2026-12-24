import { log } from '@/utils/log'
import { createServer, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { deliverWebhook } from '../src/services/notifications/deliverWebhook'

// The guard refuses loopback on purpose, so only its answer is replaced: the
// request itself goes through the real fetch and the real pinned dispatcher.
vi.mock('@/services/security/resolvePublicAddresses', () => ({
  resolvePublicAddresses: async () =>
    Promise.resolve({ ok: true, addresses: ['127.0.0.1'] }),
}))

const received: {
  method: string | undefined
  url: string | undefined
  body: string
}[] = []
let server: Server
let origin = ''

/** Listens on a free loopback port and returns the URL to reach it by. */
async function listen(target: Server): Promise<string> {
  await new Promise<void>((resolve) => {
    target.listen(0, '127.0.0.1', resolve)
  })
  const { port } = target.address() as AddressInfo
  return `http://hooks.example.com:${String(port)}`
}

beforeAll(async () => {
  server = createServer((req, res) => {
    let body = ''
    req.on('data', (chunk: Buffer) => {
      body += chunk.toString()
    })
    req.on('end', () => {
      received.push({ method: req.method, url: req.url, body })
      const status = Number(/^\/redirect\/(\d+)$/.exec(req.url ?? '')?.[1])
      res.writeHead(status || 200, status ? { location: '/new' } : {}).end()
    })
  })
  origin = await listen(server)
})

afterAll(() => {
  server.closeAllConnections()
  server.close()
})

beforeEach(() => {
  received.length = 0
})

describe('webhook delivery over a real connection', () => {
  it('reaches the pinned address with the body', async () => {
    expect(await deliverWebhook(`${origin}/hook`, '{"a":1}', null)).toEqual({
      status: 200,
      error: null,
      retryable: false,
    })
    expect(received).toEqual([
      { method: 'POST', url: '/hook', body: '{"a":1}' },
    ])
  })

  it.each([301, 302, 303])(
    'fails without a retry on a %i, which would lose the event',
    async (status) => {
      const url = `${origin}/redirect/${String(status)}`
      expect(await deliverWebhook(url, '{}', null)).toEqual({
        status: null,
        error: 'REDIRECT_DROPS_BODY',
        retryable: false,
      })
      expect(received).toHaveLength(1)
    },
  )

  it.each([307, 308])('follows a %i with the same body', async (status) => {
    const url = `${origin}/redirect/${String(status)}`
    expect(await deliverWebhook(url, '{}', null)).toMatchObject({ status: 200 })
    expect(received.at(-1)).toEqual({ method: 'POST', url: '/new', body: '{}' })
  })

  it('logs why a connection failed and stores only the code', async () => {
    const warn = vi.spyOn(log, 'warn').mockImplementation(() => undefined)
    const closed = createServer()
    const url = await listen(closed)
    await new Promise((resolve) => closed.close(resolve))
    const res = await deliverWebhook(url, '{}', null)
    expect(res).toMatchObject({ error: 'NETWORK', retryable: true })
    expect(warn).toHaveBeenCalledWith(
      'webhook.delivery_failed',
      expect.objectContaining({
        message: expect.stringContaining('ECONNREFUSED') as string,
      }),
    )
    warn.mockRestore()
  })
})
