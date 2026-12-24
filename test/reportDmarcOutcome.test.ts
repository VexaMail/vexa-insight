import { runMigrations } from '@/lib/db'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
  getSession: vi.fn(async () => Promise.resolve(null)),
}))

const fixture = (name: string): Buffer =>
  readFileSync(path.join(__dirname, 'fixtures', 'dmarc', name))

describe('report list DMARC outcome', () => {
  beforeAll(async () => {
    setupTestDb()
    runMigrations()
    // Warm the service graph here, under the hook timeout: the first test
    // otherwise pays the cold import under its own 5 s limit and times out
    // when the full suite loads every worker at once.
    await import('@/services/reports')
  })

  beforeEach(async () => {
    resetDmarcDb()
    const { ingestParsedReport } = await import('@/services/reports')
    const { parseDmarcXml } = await import('@/utils/dmarc')
    for (const name of [
      'mixed-dmarc-outcome.xml',
      'spf-only-dmarc-outcome.xml',
      'aligned-dmarc-outcome.xml',
    ]) {
      const result = await ingestParsedReport(parseDmarcXml(fixture(name)))
      expect(result.ingested).toBe(true)
    }
  })

  it('separates DMARC failures from messages aligned on SPF or DKIM only', async () => {
    const { getReportsInDateRange } = await import('@/services/reports')
    const { items } = await getReportsInDateRange({ page: 1, pageSize: 25 })
    const byReportId = new Map(items.map((r) => [r.reportId, r.dmarcOutcome]))

    expect(byReportId.get('mixed-dmarc-outcome-2026-10')).toEqual({
      totalMessages: 8,
      failingMessages: 3,
      partiallyAlignedMessages: 5,
    })
    expect(byReportId.get('spf-only-dmarc-outcome-2026-10')).toEqual({
      totalMessages: 5,
      failingMessages: 0,
      partiallyAlignedMessages: 5,
    })
    expect(byReportId.get('aligned-dmarc-outcome-2026-10')).toEqual({
      totalMessages: 4,
      failingMessages: 0,
      partiallyAlignedMessages: 0,
    })
  })

  it('attaches the same outcome to the latest reports', async () => {
    const { getLatestReports } = await import('@/services/reports')
    const items = await getLatestReports({ limit: 10 })
    const mixed = items.find(
      (r) => r.reportId === 'mixed-dmarc-outcome-2026-10',
    )
    expect(mixed?.dmarcOutcome).toEqual({
      totalMessages: 8,
      failingMessages: 3,
      partiallyAlignedMessages: 5,
    })
  })
})
