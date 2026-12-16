import { sql } from 'drizzle-orm'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const { executeDns, resolveForwardAddresses } = vi.hoisted(() => ({
  executeDns: vi.fn(),
  resolveForwardAddresses: vi.fn(),
}))

vi.mock('@/services/ip-hostname/executeDns', () => ({ executeDns }))
vi.mock('@/services/ip-hostname/resolveForwardAddresses', () => ({
  resolveForwardAddresses,
}))

setupTestDb()
const { getDb, ipHostnameEnrichments, ipRdnsChanges, runMigrations } =
  await import('@/lib/db')
const { lookupAndPersist } =
  await import('../src/services/ip-hostname/lookupAndPersist')
const { getIpHostnameEnrichment, listIpRdnsChanges } =
  await import('@/services/ip-hostname')

const IP = '192.0.2.10'
const PTR = 'mail.example.com'
const DAY_MS = 86_400_000
const T0 = new Date(Date.UTC(2026, 9, 1))

function reverseFinds(name: string) {
  executeDns.mockResolvedValueOnce({
    hostname: name,
    hostnames: [name],
    status: 'success',
    error: null,
  })
}

describe('lookupAndPersist forward confirmation', () => {
  beforeAll(() => {
    runMigrations()
  })

  beforeEach(() => {
    executeDns.mockReset()
    resolveForwardAddresses.mockReset()
    getDb().delete(ipHostnameEnrichments).run()
    getDb().delete(ipRdnsChanges).run()
  })

  it('stores a confirmed PTR as the baseline without a change entry', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])

    await lookupAndPersist(IP, T0, 1000)

    const stored = await getIpHostnameEnrichment(IP)
    expect(stored).toMatchObject({
      hostname: PTR,
      lookupStatus: 'success',
      fcrdnsStatus: 'confirmed',
      fcrdnsName: PTR,
      fcrdnsCheckedAt: T0,
      lastSuccessAt: T0,
    })
    expect(await listIpRdnsChanges(IP)).toEqual([])
  })

  it('keeps the last completed check when a resolver fails', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])
    await lookupAndPersist(IP, T0, 1000)

    const later = new Date(T0.getTime() + DAY_MS)
    reverseFinds(PTR)
    resolveForwardAddresses.mockRejectedValueOnce(new Error('queryA ETIMEOUT'))
    const result = await lookupAndPersist(IP, later, 1000)

    expect(result.status).toBe('failed')
    const stored = await getIpHostnameEnrichment(IP)
    expect(stored).toMatchObject({
      hostname: PTR,
      lookupStatus: 'failed',
      fcrdnsStatus: 'confirmed',
      fcrdnsCheckedAt: T0,
      lastLookupAt: later,
    })
    expect(stored?.error).toContain('ETIMEOUT')
    expect(await listIpRdnsChanges(IP)).toEqual([])
  })

  it('keeps the stored PTR when the reverse lookup itself fails', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])
    await lookupAndPersist(IP, T0, 1000)

    executeDns.mockResolvedValueOnce({
      hostname: null,
      hostnames: [],
      status: 'failed',
      error: 'Timeout resolving DNS',
    })
    await lookupAndPersist(IP, new Date(T0.getTime() + DAY_MS), 1000)

    const stored = await getIpHostnameEnrichment(IP)
    expect(stored?.hostname).toBe(PTR)
    expect(stored?.error).toBe('Timeout resolving DNS')
  })

  it('records a change when a later completed check differs', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])
    await lookupAndPersist(IP, T0, 1000)

    const later = new Date(T0.getTime() + DAY_MS)
    reverseFinds('host.example.net')
    resolveForwardAddresses.mockResolvedValueOnce(['198.51.100.9'])
    await lookupAndPersist(IP, later, 1000)

    expect(await listIpRdnsChanges(IP)).toEqual([
      {
        previousHostname: PTR,
        hostname: 'host.example.net',
        previousFcrdnsStatus: 'confirmed',
        fcrdnsStatus: 'mismatch',
        observedAt: later.getTime() / 1000,
      },
    ])
    const stored = await getIpHostnameEnrichment(IP)
    expect(stored).toMatchObject({ fcrdnsStatus: 'mismatch', fcrdnsName: null })
  })

  it('stores neither the outcome nor the change when the history fails', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])
    await lookupAndPersist(IP, T0, 1000)

    getDb().run(
      sql`CREATE TRIGGER reject_change BEFORE INSERT ON ip_rdns_changes
          BEGIN SELECT RAISE(ABORT, 'disk full'); END`,
    )
    reverseFinds('host.example.net')
    resolveForwardAddresses.mockResolvedValueOnce(['198.51.100.9'])
    await expect(
      lookupAndPersist(IP, new Date(T0.getTime() + DAY_MS), 1000),
    ).rejects.toThrow()
    getDb().run(sql`DROP TRIGGER reject_change`)

    const stored = await getIpHostnameEnrichment(IP)
    expect(stored).toMatchObject({ hostname: PTR, fcrdnsStatus: 'confirmed' })
  })

  it('records a removed PTR as no_ptr', async () => {
    reverseFinds(PTR)
    resolveForwardAddresses.mockResolvedValueOnce([IP])
    await lookupAndPersist(IP, T0, 1000)

    executeDns.mockResolvedValueOnce({
      hostname: null,
      hostnames: [],
      status: 'not_found',
      error: 'ENOTFOUND',
    })
    await lookupAndPersist(IP, new Date(T0.getTime() + DAY_MS), 1000)

    const [change] = await listIpRdnsChanges(IP)
    expect(change).toMatchObject({ hostname: null, fcrdnsStatus: 'no_ptr' })
  })
})
