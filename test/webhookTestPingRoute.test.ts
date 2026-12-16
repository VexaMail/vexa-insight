import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const deliver = vi.hoisted(() =>
  vi.fn<(request: { url: string }) => Promise<unknown>>(),
)
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth', () => ({ requirePermission: () => null }))
vi.mock('@/services/notifications/deliverWebhookWithRetry', () => ({
  deliverWebhookWithRetry: deliver,
}))
vi.mock('@/services/notifications/listWebhookEndpoints', () => ({
  listWebhookEndpoints: () =>
    [
      { id: 1 },
      { id: 2 },
      { id: 3, enabled: false },
      { id: 4, events: 'report.ingested' },
    ].map((endpoint) => ({
      url: `https://hooks.example.com/${String(endpoint.id)}`,
      enabled: true,
      events: 'test.ping',
      secret: null,
      ...endpoint,
    })),
}))
vi.mock('@/lib/db', () => ({
  webhookEndpoints: {},
  getDb: () => ({
    update: () => ({ set: () => ({ where: () => ({ run: () => {} }) }) }),
  }),
}))

const { POST } = await import('../app/api/v1/admin/webhooks/[id]/route')

describe('POST /api/v1/admin/webhooks/{id}', () => {
  beforeEach(() => {
    deliver.mockReset()
    deliver.mockResolvedValue({ status: 200, error: null, attempts: 1 })
  })

  const ping = async (id: string) =>
    POST(
      new Request(`https://vexa.example.com/api/v1/admin/webhooks/${id}`, {
        method: 'POST',
      }) as unknown as NextRequest,
      { params: Promise.resolve({ id }) },
    )

  it('pings only the endpoint in the URL when two are eligible', async () => {
    expect((await ping('2')).status).toBe(200)
    expect(deliver).toHaveBeenCalledTimes(1)
    expect(deliver.mock.calls[0]?.[0].url).toBe('https://hooks.example.com/2')
  })

  it.each([
    ['unknown', '99', 404],
    ['disabled', '3', 404],
    ['not subscribed', '4', 404],
    ['not numeric', 'abc', 400],
  ])('sends nothing when the id is %s', async (_case, id, status) => {
    expect((await ping(id)).status).toBe(status)
    expect(deliver).not.toHaveBeenCalled()
  })
})
