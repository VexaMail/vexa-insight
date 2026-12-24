import { domains, getDb, runMigrations } from '@/lib/db'
import { getAllowedDomainIds } from '@/services/auth'
import { getReportsByDomainId, ingestParsedReport } from '@/services/reports'
import { parseDmarcXml } from '@/utils/dmarc'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(),
  getSession: vi.fn(async () => Promise.resolve(null)),
}))

describe('getReportsByDomainId', () => {
  let domainId = 0

  beforeAll(async () => {
    setupTestDb()
    runMigrations()
    resetDmarcDb()
    await ingestParsedReport(
      parseDmarcXml(
        readFileSync(path.join(__dirname, 'fixtures', 'dmarc', 'google.xml')),
      ),
    )
    domainId = getDb().select({ id: domains.id }).from(domains).get()?.id ?? 0
  })

  it.each([
    ['an unrestricted caller', () => null, 1],
    ['a caller allowed on the domain', () => [domainId], 1],
    ['a caller restricted to another domain', () => [domainId + 1], 0],
    ['a caller allowed nothing', () => [], 0],
  ])('serves %s', async (_who, allowed, expected) => {
    vi.mocked(getAllowedDomainIds).mockResolvedValue(allowed())
    expect(await getReportsByDomainId(domainId)).toHaveLength(expected)
  })
})
