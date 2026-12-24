import { getDb, runMigrations, users } from '@/lib/db'
import type { UserFormInput } from '@/types/users'
import { buildUserPayload } from '@/utils/users'
import { eq } from 'drizzle-orm'
import type { NextRequest } from 'next/server'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth/getSession', () => ({
  getSession: async () => Promise.resolve(null),
}))
vi.mock('@/services/auth/requirePermission', () => ({
  requirePermission: async () => Promise.resolve(null),
}))

const { POST } = await import('../app/api/v1/users/route')
const { PUT } = await import('../app/api/v1/users/[id]/route')

const FORM: UserFormInput = {
  username: 'reader@example.com',
  password: 'a-long-password',
  role: 'user',
  domainMode: 'all',
  domainsInput: '',
  isEdit: false,
}

function request(body: unknown): NextRequest {
  return new Request('https://vexa.example.com/api/v1/users', {
    method: 'POST',
    body: JSON.stringify(body),
  }) as unknown as NextRequest
}

/** The request the user form sends for these fields. */
function formRequest(fields: Partial<UserFormInput>): NextRequest {
  const built = buildUserPayload({ ...FORM, ...fields })
  if ('error' in built) throw new Error(built.error)
  return request(built.payload)
}

const storedDomains = () =>
  getDb().select().from(users).where(eq(users.username, FORM.username)).get()
    ?.allowedDomains

async function create(fields: Partial<UserFormInput>) {
  const res = await POST(formRequest(fields))
  expect(res.status).toBe(200)
  const { data } = (await res.json()) as { data: { id: string } }
  return { params: Promise.resolve({ id: data.id }) }
}

describe('allowed domains saved from the user form', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(users).run()
  })

  it('creates and edits an account with all domains', async () => {
    const context = await create({})
    expect(storedDomains()).toBeNull()

    const res = await PUT(formRequest({ isEdit: true }), context)
    expect(res.status).toBe(200)
    expect(storedDomains()).toBeNull()
  })

  it('lifts a restriction with null and keeps it when omitted', async () => {
    const context = await create({
      domainMode: 'selected',
      domainsInput: 'example.com',
    })
    expect((await PUT(request({ role: 'viewer' }), context)).status).toBe(200)
    expect(storedDomains()).toBe('["example.com"]')

    const res = await PUT(formRequest({ isEdit: true }), context)
    expect(res.status).toBe(200)
    expect(storedDomains()).toBeNull()
  })
})
