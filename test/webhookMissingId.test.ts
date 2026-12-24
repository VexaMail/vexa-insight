import * as db from '@/lib/db'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const audit = vi.hoisted(() => vi.fn())
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth', () => ({
  requirePermission: () => null,
  recordSessionAuditEvent: audit,
}))

const route = await import('../app/api/v1/admin/webhooks/[id]/route')

const call = async (method: 'PATCH' | 'DELETE', id: string) =>
  route[method](
    new Request('https://vexa.example.com/', {
      method,
      ...(method === 'PATCH' && { body: JSON.stringify({ name: 'New' }) }),
    }) as unknown as NextRequest,
    { params: Promise.resolve({ id }) },
  )

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
  const now = new Date()
  db.getDb()
    .insert(db.webhookEndpoints)
    .values({
      id: 1,
      name: 'Hook',
      url: 'https://hooks.example.com/1',
      events: 'test.ping',
      createdAt: now,
      updatedAt: now,
    })
    .run()
})
beforeEach(() => {
  audit.mockReset()
})

it.each([
  ['PATCH', '99', 404],
  ['DELETE', '99', 404],
  ['PATCH', '1abc', 400],
  ['DELETE', '1abc', 400],
] as const)('%s of endpoint %s answers %i', async (method, id, status) => {
  expect((await call(method, id)).status).toBe(status)
  expect(audit).not.toHaveBeenCalled()
})

it('changes and deletes an endpoint that exists', async () => {
  expect((await call('PATCH', '1')).status).toBe(200)
  expect((await call('DELETE', '1')).status).toBe(200)
  expect(audit).toHaveBeenCalledTimes(2)
})
