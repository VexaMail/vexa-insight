import { auditLog, getDb, runMigrations, users } from '@/lib/db'
import { eq } from 'drizzle-orm'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const ADMIN = { id: 'admin-1', username: 'admin@example.com' }

vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
// Like the real one: no session once the account behind it is gone.
vi.mock('@/services/auth/getSession', () => ({
  getSession: async () => {
    const row = getDb().select().from(users).where(eq(users.id, ADMIN.id)).get()
    return Promise.resolve(row ? { user: ADMIN } : null)
  },
}))
vi.mock('@/services/auth/requirePermission', () => ({
  requirePermission: async () => Promise.resolve(null),
}))

const { POST } = await import('../app/api/v1/users/route')
const { DELETE, PUT } = await import('../app/api/v1/users/[id]/route')

function request(body?: unknown): NextRequest {
  return new Request('https://vexa.example.com/api/v1/users', {
    method: 'POST',
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  }) as unknown as NextRequest
}

const context = (id: string) => ({ params: Promise.resolve({ id }) })

const auditRows = () =>
  getDb()
    .select()
    .from(auditLog)
    .all()
    .map((row) => ({
      action: row.action,
      actorId: row.actorId,
      targetId: row.targetId,
      metadata:
        row.metadata === null ? null : (JSON.parse(row.metadata) as unknown),
    }))

const NEW_USER = {
  username: 'reader@example.com',
  password: 'a-long-password',
  role: 'user',
}

describe('users routes', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    const db = getDb()
    db.delete(auditLog).run()
    db.delete(users).run()
    db.insert(users)
      .values({ ...ADMIN, passwordHash: 'x', role: 'admin' })
      .run()
  })

  it('audits a creation, a role change and a deletion with the actor', async () => {
    const created = await POST(request(NEW_USER))
    const { data } = (await created.json()) as { data: { id: string } }
    await PUT(
      request({ role: 'admin', allowedDomains: ['example.com'] }),
      context(data.id),
    )
    await DELETE(request(), context(data.id))

    const row = { actorId: ADMIN.id, targetId: data.id }
    expect(auditRows()).toEqual([
      { ...row, action: 'user.created', metadata: { role: 'user' } },
      {
        ...row,
        action: 'user.role.changed',
        metadata: { from: 'user', to: 'admin' },
      },
      {
        ...row,
        action: 'user.updated',
        metadata: { fields: ['allowedDomains'] },
      },
      {
        ...row,
        action: 'user.deleted',
        metadata: { username: NEW_USER.username },
      },
    ])
  })

  it('names a duplicate username on creation and on rename', async () => {
    await POST(request(NEW_USER))
    for (const res of [
      await POST(request(NEW_USER)),
      await PUT(request({ username: NEW_USER.username }), context(ADMIN.id)),
    ]) {
      expect(res.status).toBe(400)
      expect(await res.json()).toEqual({
        error: { code: 'BAD_REQUEST', message: 'Username already exists' },
      })
    }
  })

  it('keeps the actor when an admin deletes their own account', async () => {
    getDb()
      .insert(users)
      .values({
        id: 'admin-2',
        username: 'second@example.com',
        passwordHash: 'x',
        role: 'admin',
      })
      .run()
    await DELETE(request(), context(ADMIN.id))
    expect(auditRows()).toEqual([
      {
        action: 'user.deleted',
        actorId: ADMIN.id,
        targetId: ADMIN.id,
        metadata: { username: ADMIN.username },
      },
    ])
  })

  it('refuses to delete the last admin and leaves no audit row', async () => {
    const res = await DELETE(request(), context(ADMIN.id))
    expect(res.status).toBe(400)
    expect(await res.json()).toEqual({
      error: { code: 'BAD_REQUEST', message: 'Cannot delete the last admin.' },
    })
    expect(auditRows()).toEqual([])
  })
})
