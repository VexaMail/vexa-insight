import {
  getDb,
  ipAddresses,
  ipHostnameEnrichments,
  normalizedEvents,
  runMigrations,
} from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import { getReportsGroups } from '@/services/reports'
import { eq } from 'drizzle-orm'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { insertSeedIp } from './setup/insertSeedIp'
import { insertSeedReport } from './setup/insertSeedReport'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({ getAllowedDomainIds: vi.fn() }))

const NOW = new Date('2026-07-02T00:00:00Z')
const END = NOW.getTime() / 1000
const BEGIN = END - 86_400

function seedIp(
  ip: string,
  hostname: string | null,
  countryCode: string | null,
) {
  const id = insertSeedIp(NOW, ip)
  const db = getDb()
  db.update(ipAddresses)
    .set({ countryCode })
    .where(eq(ipAddresses.id, id))
    .run()
  if (hostname) {
    db.insert(ipHostnameEnrichments)
      .values({
        ip,
        hostname,
        lookupStatus: 'success',
        createdAt: NOW,
        updatedAt: NOW,
      })
      .run()
  }
  return id
}

describe('reports grouped by one property', () => {
  let domainIds: number[] = []

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    resetDmarcDb()
    vi.mocked(getAllowedDomainIds).mockResolvedValue(null)
    domainIds = insertSeedDomains(2, NOW)
    const report = insertSeedReport({
      domainIndex: 0,
      reportIndex: 0,
      beginUnix: BEGIN,
      endUnix: END,
      now: NOW,
    })
    const first = seedIp('203.0.113.1', 'a1.mail.example.net', 'ES')
    const second = seedIp('203.0.113.2', 'b7.mail.example.net', 'ES')
    const third = seedIp('198.51.100.3', null, null)
    const seed = (
      domainIndex: number,
      ipAddressId: number,
      count: number,
      [spfAligned, dkimAligned, disposition]: [boolean, boolean, string],
    ) => {
      getDb()
        .insert(normalizedEvents)
        .values({
          rawReportId: report,
          domainId: domainIds[domainIndex] ?? 0,
          ipAddressId,
          spfResult: spfAligned ? 'pass' : 'fail',
          dkimResult: dkimAligned ? 'pass' : 'fail',
          spfAligned,
          dkimAligned,
          disposition,
          count,
          reportBeginDate: BEGIN,
          reportEndDate: END,
          createdAt: NOW,
        })
        .run()
    }
    seed(0, first, 10, [true, true, 'none'])
    seed(0, first, 4, [false, false, 'reject'])
    seed(0, second, 6, [false, true, 'none'])
    seed(1, third, 5, [false, false, 'none'])
  })

  it('adds up each source with its hostname, most messages first', async () => {
    const rows = await getReportsGroups({}, 'source')
    expect(rows).toMatchObject([
      {
        label: '203.0.113.1',
        detail: 'a1.mail.example.net',
        messages: 14,
        passingMessages: 10,
        countryCode: 'ES',
      },
      { label: '203.0.113.2', messages: 6, passingMessages: 6 },
      { label: '198.51.100.3', detail: 'No reverse DNS', countryCode: null },
    ])
  })

  it('names what aligned, or what the receiver did when nothing did', async () => {
    const rows = await getReportsGroups({}, 'result')
    expect(rows.map((row) => [row.label, row.messages])).toEqual([
      ['Aligned on SPF and DKIM', 10],
      ['Aligned on DKIM only', 6],
      ['Failed DMARC, no action taken', 5],
      ['Failed DMARC, rejected', 4],
    ])
  })

  it('reads the hosts of one provider as one row', async () => {
    const rows = await getReportsGroups({}, 'host')
    expect(rows).toMatchObject([
      { label: 'example.net', messages: 20, passingMessages: 16, sources: 2 },
      { key: null, label: 'No reverse DNS', messages: 5, sources: 1 },
    ])
  })

  it('names countries and says when one is unknown', async () => {
    const rows = await getReportsGroups({}, 'country')
    expect(rows.map((row) => [row.label, row.messages])).toEqual([
      ['Spain', 20],
      ['Unknown country', 5],
    ])
  })

  it('applies the list filters', async () => {
    const byDomain = await getReportsGroups(
      { domain: 'example1.com' },
      'receiver',
    )
    expect(byDomain).toMatchObject([{ label: 'test-org', messages: 5 }])
    const later = new Date('2026-08-01T00:00:00Z')
    expect(await getReportsGroups({ from: later }, 'receiver')).toEqual([])
    expect(await getReportsGroups({ org: 'other-org' }, 'receiver')).toEqual([])
  })

  it('counts only the domains the viewer may see', async () => {
    vi.mocked(getAllowedDomainIds).mockResolvedValue(domainIds.slice(1))
    const rows = await getReportsGroups({}, 'source')
    expect(rows.map((row) => row.label)).toEqual(['198.51.100.3'])
    expect(
      await getReportsGroups({ domain: 'example0.com' }, 'source'),
    ).toEqual([])
    vi.mocked(getAllowedDomainIds).mockResolvedValue([])
    expect(await getReportsGroups({}, 'source')).toEqual([])
  })
})
