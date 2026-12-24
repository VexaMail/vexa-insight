import { dnsSnapshots, getDb, runMigrations } from '@/lib/db'
import { listDnsHistory, recordDnsSnapshot } from '@/services/dns-history'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { makeDnsDiagnostics } from './setup/makeDnsDiagnostics'
import { setupTestDb } from './setup/setupTestDb'

const lookup = vi.hoisted(() => ({
  current: {},
  failedHosts: [] as string[],
}))
const dispatch = vi.hoisted(() => vi.fn())

vi.mock('@/services/diagnostics', () => ({
  forgetDomainDnsRun: vi.fn(),
  getDomainDnsRecords: vi.fn(async () => Promise.resolve(lookup.current)),
  trackDnsLookupFailures: async (run: () => Promise<unknown>) => ({
    value: await run(),
    failedHosts: lookup.failedHosts,
  }),
}))
vi.mock('@/services/notifications', () => ({
  fireAndForgetDispatch: dispatch,
}))

const DOMAIN = 'example.com'
const SPF_BEFORE = 'v=spf1 include:_spf.example.net -all'
const SPF_AFTER = 'v=spf1 -all'
const DKIM_RECORD = 'v=DKIM1; p=AAA'

describe('recordDnsSnapshot', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(dnsSnapshots).run()
    dispatch.mockClear()
    lookup.failedHosts = []
  })

  it('stores a baseline on the first lookup without announcing it', async () => {
    lookup.current = makeDnsDiagnostics({
      dkim: [{ selector: 'mail', record: DKIM_RECORD, valid: true }],
    })
    const changes = await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)
    expect(changes.map((c) => c.recordKind)).toEqual([
      'dkim:mail',
      'dmarc',
      'spf',
    ])
    expect(dispatch).not.toHaveBeenCalled()
  })

  it('stores and announces only what changed', async () => {
    lookup.current = makeDnsDiagnostics()
    await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)
    lookup.current = makeDnsDiagnostics({ spf: SPF_AFTER })
    const changes = await recordDnsSnapshot(DOMAIN, 'manual', 2e12)
    expect(changes).toEqual([
      {
        recordKind: 'spf',
        previous: SPF_BEFORE,
        current: SPF_AFTER,
      },
    ])
    expect(dispatch).toHaveBeenCalledWith('dns.record_changed', {
      domain: DOMAIN,
      record: 'spf',
      previous: SPF_BEFORE,
      current: SPF_AFTER,
    })
    const history = await listDnsHistory(DOMAIN)
    expect(history[0]).toMatchObject({
      recordKind: 'spf',
      value: SPF_AFTER,
      source: 'manual',
    })
  })

  it('records a DKIM selector that stops answering as removed', async () => {
    lookup.current = makeDnsDiagnostics({
      dkim: [{ selector: 'mail', record: DKIM_RECORD, valid: true }],
    })
    await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)
    lookup.current = makeDnsDiagnostics()
    const changes = await recordDnsSnapshot(DOMAIN, 'scheduled', 2e12)
    expect(changes).toEqual([
      { recordKind: 'dkim:mail', previous: DKIM_RECORD, current: null },
    ])
  })

  it('keeps the last value of a record whose lookup failed', async () => {
    const dkim = [{ selector: 'mail', record: DKIM_RECORD, valid: true }]
    lookup.current = makeDnsDiagnostics({ dkim })
    await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)

    lookup.current = makeDnsDiagnostics({ spf: null, dmarc: null })
    lookup.failedHosts = [
      `_dmarc.${DOMAIN}`,
      `insight-probe._domainkey.${DOMAIN}`,
    ]
    // SPF did answer, so its removal is real; DMARC and DKIM are unknown.
    expect(await recordDnsSnapshot(DOMAIN, 'scheduled', 2e12)).toEqual([
      { recordKind: 'spf', previous: SPF_BEFORE, current: null },
    ])
    expect(dispatch).toHaveBeenCalledTimes(1)
  })

  it('still records what answered when another lookup failed', async () => {
    lookup.current = makeDnsDiagnostics({
      dkim: [{ selector: 'mail', record: DKIM_RECORD, valid: true }],
    })
    await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)
    lookup.current = makeDnsDiagnostics({ spf: SPF_AFTER })
    // An unrelated selector and the MX lookup at the apex got no answer.
    lookup.failedHosts = [DOMAIN, `retired._domainkey.${DOMAIN}`]
    expect(await recordDnsSnapshot(DOMAIN, 'scheduled', 2e12)).toEqual([
      { recordKind: 'dkim:mail', previous: DKIM_RECORD, current: null },
      { recordKind: 'spf', previous: SPF_BEFORE, current: SPF_AFTER },
    ])
  })

  it('stores nothing when the records are unchanged', async () => {
    lookup.current = makeDnsDiagnostics()
    await recordDnsSnapshot(DOMAIN, 'scheduled', 1e12)
    expect(await recordDnsSnapshot(DOMAIN, 'scheduled', 2e12)).toEqual([])
    expect(await listDnsHistory(DOMAIN)).toHaveLength(2)
  })
})
