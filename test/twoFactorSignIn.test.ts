import type { ActionState } from '@/actions/ActionState'
import type { TwoFactorState } from '@/types/two-factor'
import { totpCode } from '@/utils/totp'
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const jar = vi.hoisted(() => ({ session: '', address: 0 }))
vi.mock('next/headers', () => ({
  headers: () =>
    new Headers({ 'x-forwarded-for': `192.0.2.${String(++jar.address)}` }),
  cookies: () => ({
    set: (_name: string, value: string) => {
      jar.session = value
    },
    get: () => ({ value: jar.session }),
    delete: vi.fn(),
  }),
}))
vi.mock('next/navigation', () => ({ redirect: vi.fn() }))

const PASSWORD = 'placeholder-password'
const KEY = 'k'.repeat(32)
const PERIOD = 30_000

function form(values: Record<string, string>): FormData {
  const data = new FormData()
  for (const [name, value] of Object.entries(values)) data.set(name, value)
  return data
}

describe('signing in with a second factor', () => {
  let username = ''

  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
  })

  beforeEach(async () => {
    vi.stubEnv('SECRET_KEY', KEY)
    vi.useFakeTimers({ now: Date.parse('2026-09-30T12:00:00Z') })
    const { auditLog, getDb, sessions, users } = await import('@/lib/db')
    const { hashPassword } = await import('@/services/auth')
    const db = getDb()
    await db.delete(sessions)
    await db.delete(auditLog)
    await db.delete(users)
    // A new account each time: attempts are counted by account.
    const id = crypto.randomUUID()
    username = `${id}@example.com`
    await db.insert(users).values({
      id,
      username,
      passwordHash: hashPassword(PASSWORD),
    })
    jar.session = ''
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllEnvs()
  })

  async function signIn(code = ''): Promise<ActionState> {
    const { loginAction } = await import('@/actions/login')
    jar.session = ''
    return loginAction(undefined, form({ username, password: PASSWORD, code }))
  }

  async function change(
    values: Record<string, string>,
  ): Promise<TwoFactorState> {
    const { twoFactorAction } = await import('@/actions')
    return twoFactorAction({ status: 'off' }, form(values))
  }

  const codeOf = (secret: string): string =>
    totpCode(secret, Math.floor(Date.now() / PERIOD))

  /** Signs in and turns it on; the clock ends one code later. */
  async function turnOn(): Promise<{
    secret: string
    codes: readonly string[]
  }> {
    await signIn()
    const { setup } = await change({ step: 'start', password: PASSWORD })
    const secret = setup?.secret ?? ''
    const done = await change({ step: 'confirm', code: codeOf(secret) })
    expect(done.status).toBe('on')
    vi.advanceTimersByTime(PERIOD)
    return { secret, codes: done.recoveryCodes ?? [] }
  }

  it('asks for the code after the password and opens no session before', async () => {
    const { secret } = await turnOn()

    expect(await signIn()).toMatchObject({ needsCode: true })
    expect(jar.session).toBe('')
    expect(await signIn('000000')).toMatchObject({ needsCode: true })
    expect(jar.session).toBe('')

    expect(await signIn(codeOf(secret))).toBeUndefined()
    expect(jar.session).not.toBe('')
  })

  it('takes each code once', async () => {
    const { secret } = await turnOn()
    const code = codeOf(secret)
    expect(await signIn(code)).toBeUndefined()
    expect(await signIn(code)).toMatchObject({ needsCode: true })
  })

  it('takes each recovery code once, without the app', async () => {
    const { codes } = await turnOn()
    expect(codes).toHaveLength(10)
    const [code = ''] = codes
    expect(await signIn(code.toUpperCase())).toBeUndefined()
    expect(await signIn(code)).toMatchObject({ needsCode: true })
  })

  it('stops guesses, a right one included', async () => {
    const { secret } = await turnOn()
    for (let i = 0; i < 10; i++) await signIn('000000')
    expect((await signIn(codeOf(secret)))?.error).toMatch(/Too many codes/)
  })

  it('counts only after a code confirmed the app', async () => {
    await signIn()
    await change({ step: 'start', password: PASSWORD })
    expect(
      (await change({ step: 'confirm', code: '000000' })).error,
    ).toBeTruthy()
    expect(await signIn()).toBeUndefined()
  })

  it('needs the password to start and both factors to turn off', async () => {
    await signIn()
    const refused = await change({ step: 'start', password: 'x' })
    expect(refused.setup).toBeUndefined()

    const { secret } = await turnOn()
    await signIn(codeOf(secret))
    vi.advanceTimersByTime(PERIOD)
    const off = { step: 'off', password: PASSWORD }
    expect((await change({ ...off, code: '' })).status).toBe('on')
    expect(
      (await change({ ...off, code: codeOf(secret), password: 'x' })).status,
    ).toBe('on')
    expect(
      (await change({ step: 'start', password: PASSWORD })).setup,
    ).toBeUndefined()
    expect((await change({ ...off, code: codeOf(secret) })).status).toBe('off')
    expect(await signIn()).toBeUndefined()
  })

  it('ends the other sessions when it is turned on', async () => {
    await signIn()
    const { getSession } = await import('@/services/auth')
    const other = jar.session
    await turnOn()
    const own = jar.session
    expect(await getSession()).not.toBeNull()
    jar.session = other
    expect(await getSession()).toBeNull()
    jar.session = own
  })

  it('does nothing for a visitor without a session', async () => {
    expect(
      await change({ step: 'start', password: PASSWORD }),
    ).not.toHaveProperty('setup')
  })

  it('keeps the secret unreadable in the database and moves it with the key', async () => {
    const { secret } = await turnOn()
    const { getDb, userTwoFactor } = await import('@/lib/db')
    const stored = (): string =>
      JSON.stringify(getDb().select().from(userTwoFactor).all())
    expect(stored()).not.toContain(secret)

    const { runRecoveryCommand } = await import('@/services/recovery')
    const next = 'n'.repeat(32)
    await runRecoveryCommand(['rotate-key', next])
    vi.stubEnv('SECRET_KEY', next)
    expect(await signIn(codeOf(secret))).toBeUndefined()
  })

  it('can be taken off from the recovery command line', async () => {
    await turnOn()
    const { runRecoveryCommand } = await import('@/services/recovery')
    await runRecoveryCommand(['disable-2fa', username])
    expect(await signIn()).toBeUndefined()
    await expect(runRecoveryCommand(['disable-2fa', username])).rejects.toThrow(
      'has no',
    )
  })
})
