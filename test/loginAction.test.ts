import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const setCookie = vi.hoisted(() => vi.fn())
const cookie = vi.hoisted(() => ({ value: '' }))
const address = vi.hoisted(() => ({ value: '192.0.2.1' }))
vi.mock('next/headers', () => ({
  headers: () => new Headers({ 'x-forwarded-for': address.value }),
  cookies: () => ({ set: setCookie, get: () => cookie, delete: vi.fn() }),
}))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))

const PASSWORD = 'placeholder-password'

function form(username: string, password: string): FormData {
  const data = new FormData()
  data.set('username', username)
  data.set('password', password)
  return data
}

describe('loginAction', () => {
  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
  })

  beforeEach(async () => {
    vi.clearAllMocks()
    const { getDb, auditLog, sessions, users } = await import('@/lib/db')
    const { hashPassword } = await import('@/services/auth')
    const db = getDb()
    await db.delete(sessions)
    await db.delete(auditLog)
    await db.delete(users)
    await db.insert(users).values({
      id: 'u1',
      username: 'someone@example.com',
      passwordHash: hashPassword(PASSWORD),
      role: 'viewer',
    })
  })

  it('stores a digest of the cookie, which still opens the session', async () => {
    const { loginAction } = await import('@/actions/login')
    const { getDb, sessions } = await import('@/lib/db')
    const { getSession } = await import('@/services/auth')
    address.value = '192.0.2.10'

    await loginAction(undefined, form('someone@example.com', PASSWORD))

    cookie.value = String((setCookie.mock.calls[0] as unknown[])[1])
    const [row] = await getDb().select().from(sessions)
    expect(row?.id).toMatch(/^[\da-f]{64}$/)
    expect(row?.id).not.toBe(cookie.value)
    expect((await getSession())?.user.id).toBe('u1')
  })

  it('keeps a password typed as the username out of the audit log', async () => {
    const { loginAction } = await import('@/actions/login')
    const { getDb, auditLog } = await import('@/lib/db')
    address.value = '192.0.2.11'

    await loginAction(undefined, form('Str0ng-secret', 'x'))

    const entries = JSON.stringify(await getDb().select().from(auditLog))
    expect(entries).toContain('St***')
    expect(entries).not.toContain('Str0ng-secret')
  })

  it('limits attempts on one username across addresses', async () => {
    const { loginAction } = await import('@/actions/login')
    const { LOGIN_USER_LIMIT } = await import('@/actions/loginUserLimit')
    const { loginUserRateLimitKey } =
      await import('@/actions/loginUserRateLimitKey')
    const { checkRateLimit } = await import('@/utils/rateLimit')
    const attempt = async (host: number): Promise<string | undefined> => {
      address.value = `198.51.100.${String(host)}`
      const state = await loginAction(
        undefined,
        form('Target@example.com', 'x'),
      )
      return state?.error
    }

    // Each real attempt hashes a password, so all but the last one allowed are
    // counted straight on the limiter.
    for (let i = 1; i < LOGIN_USER_LIMIT; i++) {
      checkRateLimit(
        loginUserRateLimitKey('target@example.com'),
        LOGIN_USER_LIMIT,
        60_000,
      )
    }

    expect(await attempt(1)).toBe('Invalid username or password')
    expect(await attempt(2)).toMatch(/Too many login attempts/)
  })
})
