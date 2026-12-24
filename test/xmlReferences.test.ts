import Database from 'better-sqlite3'
import path from 'node:path'
import { expect, it } from 'vitest'
import { parseDmarcXml } from '../src/utils/dmarc/parseDmarcXml'
import { setupTestDb } from './setup/setupTestDb'

const TAG = '0054_message_events_index'
const XML = `<feedback><report_metadata>
<org_name>A &amp; B &#x26; &lt;C&gt;</org_name>
<report_id>1&amp;lt;&#50;&#0;</report_id>
<date_range><begin>1767225600</begin><end>1767311999</end></date_range>
</report_metadata><policy_published><domain>example.com</domain><p>none</p>
</policy_published></feedback>`

it('decodes the references of an XML text once', () => {
  expect(parseDmarcXml(Buffer.from(XML)).rawReport).toMatchObject({
    orgName: 'A & B & <C>',
    reportId: '1&lt;2&#0;',
  })
})

it('decodes the identity of stored reports, never into a repeated one', async () => {
  const dbPath = setupTestDb()
  const { applySqlFile, runMigrations } = await import('@/lib/db')
  runMigrations()
  const db = new Database(dbPath)
  const insert = db.prepare(
    "INSERT INTO raw_reports (id, report_id, org_name, policy_domain, begin_date, end_date, raw_xml, ingested_at) VALUES (?, ?, ?, 'example.com', 0, 1, '', 0)",
  )
  insert.run(1, '1&amp;lt;', 'A &amp; B')
  insert.run(2, 'x', 'C & D')
  insert.run(3, 'x', 'C &amp; D')
  // Back to right before the migration.
  db.exec(`
    DROP INDEX job_poll_events_run_message_idx;
    DELETE FROM __app_migrations WHERE tag = '${TAG}';
  `)
  applySqlFile(db, TAG, path.join(process.cwd(), 'drizzle'))
  expect(
    db.prepare('SELECT report_id, org_name FROM raw_reports ORDER BY id').all(),
  ).toEqual([
    { report_id: '1&lt;', org_name: 'A & B' },
    { report_id: 'x', org_name: 'C & D' },
    { report_id: 'x', org_name: 'C &amp; D' },
  ])
  db.close()
})
