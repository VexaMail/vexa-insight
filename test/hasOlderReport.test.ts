import { domains, getDb, ipAddresses, runMigrations } from '@/lib/db'
import { sql } from 'drizzle-orm'
import { beforeAll, describe, expect, it } from 'vitest'
import { hasOlderReport } from '../src/services/alerts/hasOlderReport'
import { setupTestDb } from './setup/setupTestDb'

describe('hasOlderReport', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  // By domain, each address costs a read of all that domain's older records:
  // over a minute of blocked server with a million of them.
  it('looks an address up by its own records', () => {
    const older = hasOlderReport(1_700_000_000, ipAddresses.id)
    const plan = getDb().all<{ detail: string }>(
      sql`explain query plan select 1 from ${domains}, ${ipAddresses} where ${older}`,
    )
    const lookup = plan
      .map((step) => step.detail)
      .filter((d) => /older/.test(d))
    expect(lookup).toHaveLength(1)
    expect(lookup[0]).toContain('event_ip_address_idx')
  })
})
