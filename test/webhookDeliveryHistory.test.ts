import { WEBHOOK_DELIVERY_HISTORY_LIMIT } from '@/constants/notifications'
import { getDb, runMigrations, webhookDeliveries } from '@/lib/db'
import {
  createWebhookEndpoint,
  deleteWebhookEndpoint,
  dispatchWebhookEvent,
  listWebhookDeliveries,
  listWebhookEndpoints,
} from '@/services/notifications'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { GET } from '../app/api/v1/admin/webhooks/[id]/deliveries/route'
import { setupTestDb } from './setup/setupTestDb'

const deliver = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
const getSession = vi.hoisted(() => vi.fn<() => Promise<unknown>>())
vi.mock('@/services/notifications/deliverWebhookWithRetry', () => ({
  deliverWebhookWithRetry: deliver,
}))
vi.mock('@/services/auth/getSession', () => ({ getSession }))

const OK = { status: 200, error: null, retryable: false, attempts: 1 }

describe('webhook delivery history', () => {
  const PING = 'test.ping'
  const create = (name: string) =>
    createWebhookEndpoint({
      name,
      url: `https://hooks.example.com/${name}`,
      enabled: true,
      events: [PING, 'ingest.failed'],
      secret: null,
    }).id
  const get = async (id: string) =>
    GET(
      new Request(
        `https://vexa.example.com/api/v1/admin/webhooks/${id}/deliveries`,
      ) as unknown as NextRequest,
      { params: Promise.resolve({ id }) },
    )
  const signInAs = (role: string) => {
    getSession.mockResolvedValue({
      user: { id: 'u1', username: 'user@example.com', role },
    })
  }

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    for (const { id } of listWebhookEndpoints()) deleteWebhookEndpoint(id)
    deliver.mockReset().mockResolvedValue(OK)
    signInAs('admin')
  })

  it('keeps each dispatch, newest first, apart per endpoint', async () => {
    const first = create('first')
    const second = create('second')
    await dispatchWebhookEvent('ingest.failed', {})
    deliver.mockResolvedValue({
      status: null,
      error: 'TIMEOUT',
      retryable: true,
      attempts: 4,
    })
    await dispatchWebhookEvent(PING, {}, [], first)

    expect(listWebhookDeliveries(first)).toMatchObject([
      { event: PING, status: 'error', error: 'TIMEOUT', attempts: 4 },
      { event: 'ingest.failed', status: '200', error: null, attempts: 1 },
    ])
    expect(listWebhookDeliveries(second)).toHaveLength(1)
    expect(listWebhookEndpoints()[0]).toMatchObject({
      lastStatus: 'error',
      lastError: 'TIMEOUT',
      lastAttempts: 4,
    })
  })

  it('deletes the oldest rows of that endpoint only', async () => {
    const quiet = create('quiet')
    await dispatchWebhookEvent(PING, {})
    const busy = create('busy')
    for (let i = 0; i < WEBHOOK_DELIVERY_HISTORY_LIMIT + 2; i += 1) {
      await dispatchWebhookEvent(PING, {}, [], busy)
    }
    const kept = listWebhookDeliveries(busy) ?? []
    expect(kept).toHaveLength(WEBHOOK_DELIVERY_HISTORY_LIMIT)
    expect((kept[0]?.id ?? 0) - (kept.at(-1)?.id ?? 0)).toBe(
      WEBHOOK_DELIVERY_HISTORY_LIMIT - 1,
    )
    expect(listWebhookDeliveries(quiet)).toHaveLength(1)
  })

  it('records nothing for an endpoint deleted during its delivery', async () => {
    const gone = create('gone')
    const kept = create('kept')
    deliver.mockImplementationOnce(async () => {
      deleteWebhookEndpoint(gone)
      return Promise.resolve(OK)
    })
    await expect(dispatchWebhookEvent(PING, {})).resolves.toBe(2)
    expect(listWebhookDeliveries(gone)).toBeNull()
    expect(listWebhookDeliveries(kept)).toHaveLength(1)
  })

  it('deletes the history with its endpoint', async () => {
    const id = create('short-lived')
    await dispatchWebhookEvent(PING, {})
    deleteWebhookEndpoint(id)
    expect(getDb().select().from(webhookDeliveries).all()).toEqual([])
  })

  it('returns the history to an administrator', async () => {
    const id = create('ops')
    await dispatchWebhookEvent(PING, {})
    const response = await get(String(id))
    expect(response.status).toBe(200)
    const { data } = (await response.json()) as { data: unknown[] }
    expect(data).toEqual([
      {
        id: expect.any(Number) as number,
        endpointId: id,
        event: PING,
        status: '200',
        error: null,
        attempts: 1,
        deliveredAt: expect.stringMatching(/^\d{4}-.*Z$/) as string,
      },
    ])
  })

  it('answers 404 for an unknown endpoint and 400 for a bad id', async () => {
    expect((await get('9999')).status).toBe(404)
    expect((await get('abc')).status).toBe(400)
  })

  it('refuses a caller without a session or without the permission', async () => {
    const id = String(create('ops'))
    getSession.mockResolvedValue(null)
    expect((await get(id)).status).toBe(401)
    signInAs('viewer')
    expect((await get(id)).status).toBe(403)
  })
})
