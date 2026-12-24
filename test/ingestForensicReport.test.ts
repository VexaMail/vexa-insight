import type * as ForensicConstants from '@/constants/forensic'
import { domains, forensicReports, getDb, runMigrations } from '@/lib/db'
import {
  getForensicReportsForDomain,
  ingestForensicReport,
} from '@/services/forensic'
import type { ForensicReport } from '@/types/forensic'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/constants/forensic', async (importOriginal) => ({
  ...(await importOriginal<typeof ForensicConstants>()),
  FORENSIC_DAILY_CAP_PER_DOMAIN: 2,
  FORENSIC_INTAKE_CAP_PER_DOMAIN: 4,
}))

const DOMAIN = 'example.com'
const SHOP = 'shop.example.com'
const DAY = Date.parse('2026-09-11T00:00:00Z') / 1000

function report(
  id: string,
  arrivalDate = DAY + 3600,
  reportedDomain = DOMAIN,
): ForensicReport {
  return {
    reportedDomain,
    feedbackType: 'auth-failure',
    authFailure: 'dmarc',
    sourceIp: '192.0.2.10',
    reportingMta: 'receiver.example',
    arrivalDate,
    headerFromDomain: DOMAIN,
    envelopeFromDomain: 'lists.example.net',
    dkimDomain: DOMAIN,
    dkimSelector: 'default',
    spfResult: null,
    dkimResult: null,
    dmarcResult: 'fail',
    originalMessageId: null,
    listId: null,
    sourceMessageId: id,
  }
}

describe('ingestForensicReport', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
    const now = new Date()
    getDb()
      .insert(domains)
      .values({ name: DOMAIN, createdAt: now, updatedAt: now })
      .run()
  })

  beforeEach(() => {
    getDb().delete(forensicReports).run()
  })

  it('stores a report mail once', () => {
    expect(ingestForensicReport(report('<a@receiver.example>')).ingested).toBe(
      true,
    )
    expect(ingestForensicReport(report('<a@receiver.example>'))).toEqual({
      ingested: false,
      reason: 'duplicate',
    })
  })

  it('stops at the daily cap per domain and starts again the next day', () => {
    ingestForensicReport(report('<1@r>'))
    ingestForensicReport(report('<2@r>'))
    expect(ingestForensicReport(report('<3@r>'))).toEqual({
      ingested: false,
      reason: 'daily_cap',
    })
    expect(ingestForensicReport(report('<4@r>', DAY + 90_000)).ingested).toBe(
      true,
    )
  })

  it('shares the cap between a domain and its subdomains', () => {
    ingestForensicReport(report('<1@r>', DAY, 'a.example.com'))
    ingestForensicReport(report('<2@r>', DAY, 'b.example.com'))
    expect(
      ingestForensicReport(report('<3@r>', DAY, 'c.example.com')),
    ).toMatchObject({ reason: 'daily_cap' })
  })

  it('bounds what arrives in one day whatever date it claims', () => {
    const results = [0, 1, 2, 3, 4].map(
      (n) =>
        ingestForensicReport(report(`<${String(n)}@r>`, DAY + n * 90_000))
          .ingested,
    )
    expect(results).toEqual([true, true, true, true, false])
  })

  it.each(['example.net', 'notexample.com', `${'a.'.repeat(200)}example.com`])(
    'drops a report about %s, which is not monitored',
    (domain) => {
      expect(ingestForensicReport(report('<1@r>', DAY, domain))).toEqual({
        ingested: false,
        reason: 'unknown_domain',
      })
    },
  )

  it('lists a domain newest first without the report mail id', () => {
    ingestForensicReport(report('<1@r>', DAY + 10))
    ingestForensicReport(report('<2@r>', DAY + 20))
    const rows = getForensicReportsForDomain('EXAMPLE.COM', 10)
    expect(rows.map((r) => r.arrivalDate)).toEqual([DAY + 20, DAY + 10])
    expect(rows[0]).not.toHaveProperty('sourceMessageId')
  })

  it('lists the reports of subdomains without a page of their own', () => {
    const now = new Date()
    getDb()
      .insert(domains)
      .values({ name: SHOP, createdAt: now, updatedAt: now })
      .run()
    const names = ['mail.example.com', SHOP, 'a.shop.example.com']
    names.forEach((name, i) => {
      ingestForensicReport(report(`<${name}>`, DAY + i * 90_000, name))
    })
    const listed = (domain: string) =>
      getForensicReportsForDomain(domain).map((row) => row.reportedDomain)
    expect(listed('Example.com')).toEqual(['mail.example.com'])
    expect(listed(SHOP).sort()).toEqual(['a.shop.example.com', SHOP])
    expect(listed('_ail.example.com')).toEqual([])
  })
})
