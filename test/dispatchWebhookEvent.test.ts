import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dispatchWebhookEvent } from '../src/services/notifications/dispatchWebhookEvent'

const deliver = vi.hoisted(() =>
  vi.fn<(request: { url: string }) => Promise<unknown>>(),
)
vi.mock('@/services/notifications/deliverWebhookWithRetry', () => ({
  deliverWebhookWithRetry: deliver,
}))
vi.mock('../src/services/notifications/deliverWebhookWithRetry', () => ({
  deliverWebhookWithRetry: deliver,
}))
vi.mock('../src/services/notifications/listWebhookEndpoints', () => ({
  listWebhookEndpoints: () =>
    [1, 2].map((id) => ({
      id,
      url: `https://hooks.example.com/${String(id)}`,
      enabled: true,
      events: 'test.ping',
      secret: null,
    })),
}))
vi.mock('@/lib/db', () => ({
  webhookEndpoints: {},
  getDb: () => ({
    update: () => ({ set: () => ({ where: () => ({ run: () => {} }) }) }),
  }),
}))

describe('dispatchWebhookEvent', () => {
  beforeEach(() => {
    deliver.mockReset()
    deliver.mockResolvedValue({ status: 200, error: null, attempts: 1 })
  })

  it('delivers to every subscribed endpoint by default', async () => {
    await dispatchWebhookEvent('test.ping', {}, [])
    expect(deliver).toHaveBeenCalledTimes(2)
  })

  it('delivers only to the requested endpoint', async () => {
    await dispatchWebhookEvent('test.ping', {}, [], 2)
    expect(deliver).toHaveBeenCalledTimes(1)
    expect(deliver.mock.calls[0]?.[0].url).toBe('https://hooks.example.com/2')
  })
})
