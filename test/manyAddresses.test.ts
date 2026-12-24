import { getDb, ipAddresses, runMigrations, sndsIpData } from '@/lib/db'
import { upsertIpsBatch } from '@/services/geoip'
import { sql } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'
import { replaceSndsStatusRows } from '../src/services/snds/replaceSndsStatusRows'
import { upsertSndsDataRows } from '../src/services/snds/upsertSndsDataRows'
import { setupTestDb } from './setup/setupTestDb'

const addresses = Array.from(
  { length: 7000 },
  (_, i) => `198.18.${String(i >> 8)}.${String(i & 255)}`,
)

/** SQLite refuses a statement with more than 32,766 values. */
describe('thousands of addresses at once', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  it('resolves every source of a large report, new or known', async () => {
    const first = await upsertIpsBatch(addresses)
    const again = await upsertIpsBatch(addresses)
    expect(first.size).toBe(addresses.length)
    expect(again).toEqual(first)
    expect(await getDb().$count(ipAddresses)).toBe(addresses.length)
  })

  it('stores a day of SNDS data and the status list', () => {
    const now = new Date()
    const rows = addresses.map((ip) => ({
      ip,
      activityStart: null,
      activityEnd: null,
      rcptCommands: 1,
      dataCommands: 1,
      messageRecipients: 1,
      filterResult: 'GREEN',
      complaintRate: 0,
      trapPeriodStart: null,
      trapPeriodEnd: null,
      trapHits: 0,
      sampleHelo: null,
      sampleMailFrom: null,
      comments: null,
      raw: '{}',
    }))
    upsertSndsDataRows('2026-12-01', rows, now)
    const stored = getDb()
      .select({ rows: sql<number>`count(*)` })
      .from(sndsIpData)
      .get()
    expect(stored?.rows).toBe(addresses.length)
    const statuses = addresses.map((ip) => ({
      firstIp: ip,
      lastIp: ip,
      blocked: 'No',
      details: null,
      raw: '{}',
    }))
    expect(replaceSndsStatusRows(statuses, now)).toBe(addresses.length)
  })
})
