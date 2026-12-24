import Database from 'better-sqlite3'
import fs from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const TAG = '0053_report_identity'
const DRIZZLE_DIR = path.join(process.cwd(), 'drizzle')
const BEGIN = 1_700_000_000

const reportXml = (domain: string, reportId: string): string =>
  `<feedback>\n<report_metadata><org_name>Example Receiver</org_name><report_id>${reportId}</report_id><date_range><begin>${String(BEGIN)}</begin><end>${String(BEGIN + 86_400)}</end></date_range></report_metadata><policy_published>\n<domain>\n ${domain}\n</domain></policy_published></feedback>`

/** Reports as the release before the migration stored them. */
const STORED = [
  { id: 1, reportId: 'with-records', rawXml: '<feedback/>' },
  { id: 2, reportId: 'empty', rawXml: reportXml('Example.ORG', 'empty') },
  { id: 3, reportId: 'no-policy', rawXml: '<feedback><domain>x</domain>' },
]

describe('report identity migration', () => {
  let dbPath = ''

  const policyDomains = (): unknown[] => {
    const db = new Database(dbPath)
    const rows = db
      .prepare('SELECT policy_domain FROM raw_reports ORDER BY id')
      .pluck()
      .all()
    db.close()
    return rows
  }

  beforeAll(async () => {
    dbPath = setupTestDb()
    const { applySqlFile, MIGRATIONS_TABLE, runMigrations } =
      await import('@/lib/db')
    const journal = JSON.parse(
      fs.readFileSync(path.join(DRIZZLE_DIR, 'meta', '_journal.json'), 'utf8'),
    ) as { entries: { tag: string }[] }
    const tags = journal.entries.map((entry) => entry.tag)

    const db = new Database(dbPath)
    db.exec(MIGRATIONS_TABLE)
    for (const tag of tags.slice(0, tags.indexOf(TAG))) {
      applySqlFile(db, tag, DRIZZLE_DIR)
    }
    const insert = db.prepare(
      "INSERT INTO raw_reports (id, report_id, org_name, begin_date, end_date, raw_xml, ingested_at) VALUES (@id, @reportId, 'Example Receiver', @begin, @end, @rawXml, 0)",
    )
    for (const row of STORED) {
      insert.run({ ...row, begin: BEGIN, end: BEGIN + 86_400 })
    }
    db.exec(`
      INSERT INTO domains (id, name, created_at, updated_at) VALUES (1, 'Example.com.', 0, 0);
      INSERT INTO ip_addresses (id, ip, first_seen_at, last_seen_at, created_at, updated_at) VALUES (1, '192.0.2.1', 0, 0, 0, 0);
      INSERT INTO normalized_events (raw_report_id, domain_id, ip_address_id, spf_result, dkim_result, spf_aligned, dkim_aligned, disposition, count, report_begin_date, report_end_date, created_at)
      VALUES (1, 1, 1, 'pass', 'pass', 1, 1, 'none', 5, ${String(BEGIN)}, ${String(BEGIN + 86_400)}, 0);
    `)
    db.close()
    runMigrations()
  }, 30_000)

  it('fills the domain of stored reports from their records or XML', () => {
    expect(policyDomains()).toEqual(['example.com', 'example.org', ''])
  })

  it.each([
    ['Example.com', 'with-records'],
    ['example.org', 'empty'],
  ])(
    'still knows the report on %s stored before it',
    async (domain, reportId) => {
      const { ingestParsedReport } = await import('@/services/reports')
      const { parseDmarcXml } = await import('@/utils/dmarc')
      const report = parseDmarcXml(Buffer.from(reportXml(domain, reportId)))
      expect((await ingestParsedReport(report)).ingested).toBe(false)
    },
  )

  it('can run again after an interrupted start', async () => {
    const db = new Database(dbPath)
    db.prepare('DELETE FROM __app_migrations WHERE tag = ?').run(TAG)
    db.close()
    const { runMigrations } = await import('@/lib/db')
    runMigrations()
    expect(policyDomains()).toEqual(['example.com', 'example.org', ''])
  })
})
