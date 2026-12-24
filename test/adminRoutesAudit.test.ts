import { auditLog, getDb, runMigrations } from '@/lib/db'
import type { NextRequest } from 'next/server'
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const ADMIN = { id: 'admin-1', username: 'admin@example.com' }
const redirect = vi.hoisted(() => vi.fn())
const invalidateSession = vi.hoisted(() => vi.fn())

vi.mock('next/navigation', () => ({ redirect }))
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth/getSession', () => ({
  getSession: async () =>
    Promise.resolve(
      invalidateSession.mock.calls.length > 0 ? null : { user: ADMIN },
    ),
}))
vi.mock('@/services/auth/invalidateSession', () => ({ invalidateSession }))
vi.mock('@/services/auth/requirePermission', () => ({
  requirePermission: async () => Promise.resolve(null),
}))

const webhooks = await import('../app/api/v1/admin/webhooks/route')
const webhook = await import('../app/api/v1/admin/webhooks/[id]/route')
const alertRule = await import('../app/api/v1/admin/alert-rules/[id]/route')
const { logoutAction } = await import('@/actions/auth')

const request = (body?: unknown) =>
  new Request('https://vexa.example.com/api/v1/admin', {
    method: 'POST',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }) as unknown as NextRequest

const context = (id: string) => ({ params: Promise.resolve({ id }) })

const auditRows = () =>
  getDb()
    .select({
      action: auditLog.action,
      actorId: auditLog.actorId,
      metadata: auditLog.metadata,
    })
    .from(auditLog)
    .all()

describe('administration audit trail', () => {
  beforeAll(() => {
    vi.stubEnv('SECRET_KEY', 'test-secret-key-value-0123456789-abcd')
    setupTestDb()
    runMigrations()
  })

  afterAll(() => {
    vi.unstubAllEnvs()
  })

  beforeEach(() => {
    getDb().delete(auditLog).run()
    invalidateSession.mockReset()
  })

  it('records webhook changes without the address or the secret', async () => {
    const created = await webhooks.POST(
      request({
        name: 'Ops',
        url: 'https://hooks.example.com/private-token',
        secret: 'a-shared-secret-value',
        events: ['failure_report.received'],
      }),
    )
    const { data } = (await created.json()) as { data: { id: number } }
    const params = context(String(data.id))
    await webhook.PATCH(request({ enabled: false }), params)
    await webhook.DELETE(request(), params)

    const rows = auditRows()
    expect(rows.map((row) => row.action)).toEqual([
      'webhook.created',
      'webhook.updated',
      'webhook.deleted',
    ])
    expect(rows.every((row) => row.actorId === ADMIN.id)).toBe(true)
    expect(JSON.stringify(rows)).not.toMatch(/private-token|shared-secret/)
  })

  it('records nothing for an alert rule that does not exist', async () => {
    const res = await alertRule.DELETE(request(), context('999'))
    expect(res.status).toBe(404)
    expect(auditRows()).toEqual([])
  })

  it('records who signed out', async () => {
    await logoutAction()
    expect(redirect).toHaveBeenCalledWith('/login')
    expect(auditRows()).toEqual([
      { action: 'auth.logout', actorId: ADMIN.id, metadata: null },
    ])
  })
})
