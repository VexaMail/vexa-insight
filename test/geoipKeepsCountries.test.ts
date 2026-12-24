import * as db from '@/lib/db'
import { refreshIpAddresses, upsertIp, upsertIpsBatch } from '@/services/geoip'
import { asc } from 'drizzle-orm'
import { beforeAll, beforeEach, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const geoip = vi.hoisted(() => ({
  lookup: vi.fn<(ip: string) => { country: string } | null>(() => null),
  hasNoData: true,
}))
vi.mock('../src/services/geoip/getGeoip', () => ({
  getGeoip: async () => Promise.resolve(geoip),
}))

const LONG_AGO = new Date('2020-01-01T00:00:00Z')
const add = (ip: string, countryCode: string | null) =>
  db
    .getDb()
    .insert(db.ipAddresses)
    .values({
      ip,
      countryCode,
      firstSeenAt: LONG_AGO,
      lastSeenAt: LONG_AGO,
      locationLastUpdate: LONG_AGO,
      createdAt: LONG_AGO,
      updatedAt: LONG_AGO,
    })
    .run()
const countries = () =>
  db
    .getDb()
    .select()
    .from(db.ipAddresses)
    .orderBy(asc(db.ipAddresses.id))
    .all()
    .map((row) => row.countryCode)

beforeAll(() => {
  setupTestDb()
  db.runMigrations()
})
beforeEach(() => {
  db.getDb().delete(db.ipAddresses).run()
  geoip.lookup.mockClear()
})

it('keeps the known countries while no GeoIP database is loaded', async () => {
  geoip.hasNoData = true
  add('192.0.2.1', 'ES')
  add('192.0.2.2', 'FR')
  add('192.0.2.3', 'DE')
  await upsertIp('192.0.2.1')
  await upsertIpsBatch(['192.0.2.2'])
  await refreshIpAddresses()
  expect(countries()).toEqual(['ES', 'FR', 'DE'])
})

it('reaches every address in turn when none resolves', async () => {
  geoip.hasNoData = false
  for (const last of [1, 2, 3, 4]) add(`192.0.2.${String(last)}`, null)
  await refreshIpAddresses(2)
  await refreshIpAddresses(2)
  expect(geoip.lookup.mock.calls.map(([ip]) => ip)).toEqual([
    '192.0.2.1',
    '192.0.2.2',
    '192.0.2.3',
    '192.0.2.4',
  ])
})
