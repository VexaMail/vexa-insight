import { domains, getDb, mailServerChecks, runMigrations } from '@/lib/db'
import {
  getMailServersReport,
  runMailServersCheck,
} from '@/services/mail-servers'
import type { MailServerCheck } from '@/types/mail-servers'
import dns from 'node:dns/promises'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/mail-servers/checkMailServer', () => ({
  checkMailServer: async (host: string): Promise<MailServerCheck> =>
    Promise.resolve({
      host,
      status: 'no_tls',
      problem: null,
      address: '192.0.2.1',
      banner: null,
      tlsVersion: null,
      certificate: null,
    }),
}))

const DOMAIN = 'example0.com'
const mx = (priority: number, exchange: string) => ({ priority, exchange })

describe('runMailServersCheck', () => {
  const resolveMx = vi.spyOn(dns, 'resolveMx')
  let domainId = 0

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(mailServerChecks).run()
    getDb().delete(domains).run()
    domainId = insertSeedDomains(1, new Date())[0] ?? 0
  })

  it('tests the preferred servers once each and keeps the result', async () => {
    resolveMx.mockResolvedValue([
      mx(20, 'b.example.com'),
      mx(10, 'A.example.com'),
      mx(30, 'a.example.com'),
      ...[1, 2, 3, 4].map((n) => mx(40 + n, `c${String(n)}.example.com`)),
    ])
    const report = await runMailServersCheck(domainId, DOMAIN)
    expect(report?.servers.map(({ host }) => host)).toEqual([
      'a.example.com',
      'b.example.com',
      'c1.example.com',
      'c2.example.com',
      'c3.example.com',
    ])
    expect(report?.skipped).toBe(1)
    expect(getMailServersReport(domainId)).toEqual(report)
  })

  it('says that a domain takes no mail', async () => {
    resolveMx.mockResolvedValue([mx(0, '')])
    expect((await runMailServersCheck(domainId, DOMAIN))?.servers).toEqual([])
  })

  it('keeps the last result when DNS does not answer', async () => {
    resolveMx.mockResolvedValue([mx(10, 'a.example.com')])
    const report = await runMailServersCheck(domainId, DOMAIN)
    resolveMx.mockRejectedValue(
      Object.assign(new Error('queryMx ESERVFAIL'), { code: 'ESERVFAIL' }),
    )
    expect(await runMailServersCheck(domainId, DOMAIN)).toBeNull()
    expect(getMailServersReport(domainId)).toEqual(report)
  })
})
