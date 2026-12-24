import { domains, getDb, runMigrations } from '@/lib/db'
import { ingestParsedReport } from '@/services/reports'
import { parseDmarcXml } from '@/utils/dmarc'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { isDkimDomainAligned } from '../src/utils/dmarc/isDkimDomainAligned'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const DOMAIN = 'example.com'
const FIXTURE = readFileSync(
  path.join(__dirname, 'fixtures', 'dmarc', 'google.xml'),
  'utf-8',
)

const reportFor = (domain: string, reportId: string) =>
  parseDmarcXml(
    Buffer.from(
      FIXTURE.replace(
        /<domain>[^<]*<\/domain>/,
        `<domain>${domain}</domain>`,
      ).replace(
        /<report_id>[^<]*<\/report_id>/,
        `<report_id>${reportId}</report_id>`,
      ),
    ),
  )

describe('letter case of reported domains', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    resetDmarcDb()
  })

  it('files every spelling of a policy domain under one domain', async () => {
    await ingestParsedReport(reportFor(DOMAIN, 'r1'))
    await ingestParsedReport(reportFor('Example.COM', 'r2'))
    await ingestParsedReport(reportFor('example.com.', 'r3'))

    const names = getDb().select({ name: domains.name }).from(domains).all()
    expect(names).toEqual([{ name: DOMAIN }])
  })

  it.each([
    [DOMAIN, 'Example.COM', true],
    ['EXAMPLE.com', 'mail.example.com', true],
    [DOMAIN, 'notexample.com', false],
    ['', DOMAIN, false],
  ])('aligns DKIM domain "%s" with "%s": %s', (domain, from, isAligned) => {
    expect(isDkimDomainAligned(domain, from)).toBe(isAligned)
  })
})
