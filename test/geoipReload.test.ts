import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { insertSeedIp } from './setup/insertSeedIp'
import { setupTestDb } from './setup/setupTestDb'

// The environment is read once, when the first module that needs it loads.
const { dataDir, library } = await vi.hoisted(async () => {
  const { mkdtempSync } = await import('node:fs')
  const created = mkdtempSync('/tmp/geoip-reload-')
  process.env.GEODATADIR = created
  return {
    dataDir: created,
    library: { country: null as string | null, imports: 0 },
  }
})
vi.mock('geoip-lite', () => {
  library.imports += 1
  return {
    lookup: () => (library.country ? { country: library.country } : null),
    reloadData: (done: () => void) => {
      library.country = 'ES'
      done()
    },
  }
})

beforeEach(async () => {
  setupTestDb()
  const { runMigrations } = await import('@/lib/db')
  runMigrations()
})

afterEach(() => {
  fs.rmSync(dataDir, { recursive: true, force: true })
})

it('uses a downloaded database at once, for known addresses too', async () => {
  const { getDb, ipAddresses } = await import('@/lib/db')
  const { getGeoip } = await import('../src/services/geoip/getGeoip')
  const { reloadGeoipData } =
    await import('../src/services/geoip/reloadGeoipData')
  const { resolveUnknownCountries } =
    await import('../src/services/geoip/resolveUnknownCountries')
  insertSeedIp(new Date(), '192.0.2.10')

  // Importing the library without data would make every later import fail.
  expect((await getGeoip()).lookup('192.0.2.10')).toBeNull()
  expect(library.imports).toBe(0)

  for (const file of ['geoip-country.dat', 'geoip-country6.dat']) {
    fs.writeFileSync(path.join(dataDir, file), '')
  }
  await reloadGeoipData()
  expect(await resolveUnknownCountries()).toBe(1)
  expect(
    getDb()
      .select({ country: ipAddresses.countryCode })
      .from(ipAddresses)
      .all(),
  ).toEqual([{ country: 'ES' }])
})
