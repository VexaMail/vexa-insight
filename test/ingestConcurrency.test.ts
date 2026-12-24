import {
  domains,
  getDb,
  ipAddresses,
  rawReports,
  runMigrations,
} from '@/lib/db'
import { ingestOneAttachment, ingestParsedReport } from '@/services/reports'
import { parseDmarcXml } from '@/utils/dmarc'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const FILE = {
  buffer: readFileSync(
    path.join(__dirname, 'fixtures', 'dmarc', 'single-record.xml'),
  ),
  filename: 'report.xml',
}
const report = () => parseDmarcXml(FILE.buffer)

const countRows = () => ({
  reports: getDb().select().from(rawReports).all().length,
  domains: getDb().select().from(domains).all().length,
  ips: getDb().select().from(ipAddresses).all().length,
})

describe('reports that arrive at the same time', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    resetDmarcDb()
  })

  it('stores one copy of the same report, whatever way it came in', async () => {
    const results = await Promise.all([
      ingestParsedReport(report()),
      ingestParsedReport(report()),
      ingestOneAttachment(FILE),
      ingestOneAttachment({ ...FILE, parsed: report() }),
    ])
    expect(results.filter((result) => result.ingested)).toHaveLength(1)
    expect(results.filter((result) => 'error' in result)).toEqual([])
    expect(countRows()).toEqual({ reports: 1, domains: 1, ips: 1 })
  })

  it('stores two first reports of a new domain and address', async () => {
    const other = report()
    other.rawReport.reportId = 'another-report'
    const results = await Promise.all([
      ingestParsedReport(report()),
      ingestParsedReport(other),
    ])
    expect(results.every((result) => result.ingested)).toBe(true)
    expect(countRows()).toEqual({ reports: 2, domains: 1, ips: 1 })
  })
})
