import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/credentials/hasValidApiKey', () => ({
  hasValidApiKey: vi.fn(async () => Promise.resolve(false)),
}))

vi.mock('@/services/auth/getSession', () => ({
  getSession: vi.fn(async () => Promise.resolve(null)),
}))

/**
 * `getAllowedDomainIds` is the only gate between a restricted user and every
 * domain-scoped query, so its contract is pinned here: null means "all
 * domains", an empty array means "none", and anything ambiguous must resolve
 * to "none" rather than "all".
 */
describe('getAllowedDomainIds', () => {
  const NOW = new Date('2026-01-15T12:00:00Z')

  const mockSession = (
    role: string,
    allowedDomains: string | null,
  ): { user: { role: string; allowedDomains: string | null } } => ({
    user: { role, allowedDomains },
  })

  beforeAll(async () => {
    setupTestDb()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    // Warm the service graph here, under the hook timeout: the first test
    // otherwise pays the cold import under its own 5 s limit and times out
    // when the full suite loads every worker at once.
    await import('@/services/auth')
    await import('@/services/credentials')
  })

  beforeEach(async () => {
    const { resetDmarcDb } = await import('./setup/resetDmarcDb')
    resetDmarcDb()
    const { getSession } = await import('@/services/auth')
    const { hasValidApiKey } = await import('@/services/credentials')
    vi.mocked(getSession).mockResolvedValue(null)
    vi.mocked(hasValidApiKey).mockResolvedValue(false)
  })

  it('treats a valid shared API key as unrestricted', async () => {
    const { hasValidApiKey } = await import('@/services/credentials')
    const { getAllowedDomainIds } = await import('@/services/auth')
    vi.mocked(hasValidApiKey).mockResolvedValue(true)

    expect(await getAllowedDomainIds()).toBeNull()
  })

  it('denies everything without a session or a key', async () => {
    const { getAllowedDomainIds } = await import('@/services/auth')

    expect(await getAllowedDomainIds()).toEqual([])
  })

  it('resolves an allow-list to domain ids', async () => {
    const { getAllowedDomainIds, getSession } = await import('@/services/auth')
    const domainIds = insertSeedDomains(3, NOW)
    vi.mocked(getSession).mockResolvedValue(
      mockSession('user', JSON.stringify(['example1.com'])) as never,
    )

    expect(await getAllowedDomainIds()).toEqual([domainIds[1]])
  })

  it('matches allowed domains in any case', async () => {
    const { getAllowedDomainIds, getAllowedDomainNames, getSession } =
      await import('@/services/auth')
    const { domains, getDb } = await import('@/lib/db')
    const { rejectForeignDomains } =
      await import('../app/api/v1/reports/upload/rejectForeignDomains')
    const [, id] = insertSeedDomains(2, NOW)
    getDb()
      .insert(domains)
      .values({ name: 'Example1.COM', createdAt: NOW, updatedAt: NOW })
      .run()
    vi.mocked(getSession).mockResolvedValue(
      mockSession('user', JSON.stringify(['EXAMPLE1.com'])) as never,
    )

    const ids = await getAllowedDomainIds()
    expect(ids).toHaveLength(2)
    expect(ids).toContain(id)
    expect(await getAllowedDomainNames()).toEqual(
      new Set(['example1.com', 'Example1.COM']),
    )
    expect(await rejectForeignDomains(['example1.COM'])).toBeNull()
    expect((await rejectForeignDomains(['Example0.com']))?.status).toBe(403)
  })

  it('leaves admins and unrestricted users unscoped', async () => {
    const { getAllowedDomainIds, getSession } = await import('@/services/auth')

    vi.mocked(getSession).mockResolvedValue(
      mockSession('admin', JSON.stringify(['example0.com'])) as never,
    )
    expect(await getAllowedDomainIds()).toBeNull()

    vi.mocked(getSession).mockResolvedValue(mockSession('user', null) as never)
    expect(await getAllowedDomainIds()).toBeNull()
  })

  it('fails closed on an unusable allow-list', async () => {
    const { getAllowedDomainIds, getSession } = await import('@/services/auth')
    insertSeedDomains(3, NOW)

    // An explicit empty list means "restricted to nothing", never "all".
    vi.mocked(getSession).mockResolvedValue(mockSession('user', '[]') as never)
    expect(await getAllowedDomainIds()).toEqual([])

    vi.mocked(getSession).mockResolvedValue(
      mockSession('user', 'not json') as never,
    )
    expect(await getAllowedDomainIds()).toEqual([])

    vi.mocked(getSession).mockResolvedValue(
      mockSession('user', '{"example0.com":true}') as never,
    )
    expect(await getAllowedDomainIds()).toEqual([])
  })

  it('denies a user whose allowed domains no longer exist', async () => {
    const { getAllowedDomainIds, getSession } = await import('@/services/auth')
    insertSeedDomains(1, NOW)
    vi.mocked(getSession).mockResolvedValue(
      mockSession('user', JSON.stringify(['deleted.com'])) as never,
    )

    expect(await getAllowedDomainIds()).toEqual([])
  })
})
