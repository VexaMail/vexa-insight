import { getDb, rawReports, runMigrations } from '@/lib/db'
import { ingestParsedReport } from '@/services/reports'
import { parseDmarcXml } from '@/utils/dmarc'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const BASE = {
  org: 'Example Receiver',
  id: 'shared-id',
  domain: 'example.com',
  begin: 1_700_000_000,
}

const reportXml = (overrides: Partial<typeof BASE> = {}): Buffer => {
  const { org, id, domain, begin } = { ...BASE, ...overrides }
  return Buffer.from(
    `<feedback><report_metadata><org_name>${org}</org_name><report_id>${id}</report_id><date_range><begin>${String(begin)}</begin><end>${String(begin + 86_400)}</end></date_range></report_metadata><policy_published><domain>${domain}</domain></policy_published><record><row><source_ip>192.0.2.1</source_ip><count>1</count></row></record></feedback>`,
  )
}

const ingest = async (overrides?: Partial<typeof BASE>) =>
  ingestParsedReport(parseDmarcXml(reportXml(overrides)))

const storedReports = () =>
  getDb().select({ id: rawReports.id }).from(rawReports).all().length

describe('report identity', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    resetDmarcDb()
  })

  it.each([
    ['receivers', { org: 'Other Receiver' }],
    ['domains', { domain: 'example.org' }],
    ['periods', { begin: BASE.begin + 86_400 }],
  ])('stores reports of two %s that share an id', async (_name, other) => {
    expect((await ingest()).ingested).toBe(true)
    expect((await ingest(other)).ingested).toBe(true)
    expect(storedReports()).toBe(2)
  })

  it('stores the daily reports of a receiver that sends no id', async () => {
    await ingest({ id: '' })
    await ingest({ id: '', begin: BASE.begin + 86_400 })
    await ingest({ id: '' })
    expect(storedReports()).toBe(2)
  })

  it('stores a report once whatever the letter case of its domain', async () => {
    await ingest()
    expect(await ingest({ domain: 'Example.COM' })).toEqual({
      ingested: false,
      reason: 'duplicate_report_id',
    })
  })
})
