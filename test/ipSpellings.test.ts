import * as db from '@/lib/db'
import { mergeIpSpellings, upsertIp } from '@/services/geoip'
import { normalizeIp } from '@/utils/geoip'
import { beforeAll, expect, it } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const SHORT = '2001:db8::1'
const LONG = '2001:0DB8:0:0:0:0:0:1'
const ALONE = '2001:DB8::2'

const day = (n: number) => new Date(Date.UTC(2026, 0, n))
const address = (ip: string, first: number, last: number) =>
  db
    .getDb()
    .insert(db.ipAddresses)
    .values({
      ip,
      firstSeenAt: day(first),
      lastSeenAt: day(last),
      createdAt: day(first),
      updatedAt: day(last),
    })
    .returning({ id: db.ipAddresses.id })
    .get().id
const review = (
  ip: string,
  verdict: 'legitimate' | 'unauthorized',
  reviewedAt: number,
) =>
  db
    .getDb()
    .insert(db.sourceReviews)
    .values({ ip, domainName: 'example.com', verdict, reviewedAt })
    .run()

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
})

it.each([
  [` [${LONG}] `, SHORT],
  [SHORT, SHORT],
  ['::FFFF:192.0.2.1', '::ffff:192.0.2.1'],
  ['192.0.2.1', '192.0.2.1'],
  ['', ''],
])('writes %j as %j', (raw, expected) => {
  expect(normalizeIp(raw)).toBe(expected)
})

it('joins what was stored under several spellings of one address', async () => {
  const conn = db.getDb()
  const shortId = address(SHORT, 5, 6)
  const longId = address(LONG, 1, 9)
  address(ALONE, 1, 1)
  const [domain] = conn
    .insert(db.domains)
    .values({ name: 'example.com', createdAt: day(1), updatedAt: day(1) })
    .returning()
    .all()
  const [report] = conn
    .insert(db.rawReports)
    .values({
      reportId: '1',
      orgName: 'Receiver',
      beginDate: 0,
      endDate: 1,
      rawXml: '',
      ingestedAt: day(1),
    })
    .returning()
    .all()
  conn
    .insert(db.normalizedEvents)
    .values({
      rawReportId: report?.id ?? 0,
      domainId: domain?.id ?? 0,
      ipAddressId: longId,
      spfResult: 'pass',
      dkimResult: 'pass',
      spfAligned: true,
      dkimAligned: true,
      disposition: 'none',
      count: 1,
      reportBeginDate: 0,
      reportEndDate: 1,
      createdAt: day(1),
    })
    .run()
  review(LONG, 'legitimate', 2)
  review(SHORT, 'unauthorized', 1)
  for (const ip of [LONG, SHORT, ALONE]) {
    conn.insert(db.ipHostnameEnrichments).values({ ip }).run()
  }

  expect(mergeIpSpellings()).toBe(2)
  expect(mergeIpSpellings()).toBe(0)

  const rows = conn.select().from(db.ipAddresses).all()
  expect(rows.map((row) => row.ip)).toEqual([SHORT, '2001:db8::2'])
  expect(rows[0]).toMatchObject({ firstSeenAt: day(1), lastSeenAt: day(9) })
  expect(conn.select().from(db.normalizedEvents).get()?.ipAddressId).toBe(
    shortId,
  )
  expect(conn.select().from(db.sourceReviews).all()).toMatchObject([
    { ip: SHORT, verdict: 'legitimate' },
  ])
  expect(conn.select().from(db.ipHostnameEnrichments).all()).toHaveLength(2)
  expect(await upsertIp(LONG)).toBe(shortId)
})
