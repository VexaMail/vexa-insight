import { getDb, normalizedEvents, runMigrations } from '@/lib/db'
import { getEnforcementReadiness } from '@/services/enforcement'
import { getDomainSources, getIpSources } from '@/services/reports'
import { createOwnSender } from '@/services/senders'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { getIpDetailPageData } from '../src/services/reports/getIpDetailPageData'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { insertSeedIp } from './setup/insertSeedIp'
import { insertSeedReport } from './setup/insertSeedReport'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth/getSession', () => ({
  getSession: async () =>
    Promise.resolve({
      user: { id: 'u1', username: 'user@example.com', role: 'admin' },
    }),
}))

const IP = '192.0.2.10'
const ALL_TIME = { hasDateFilter: false }
const OWN = {
  name: 'Office relay',
  category: 'own-server',
  matchedOn: 'address',
}

describe('own server names in the readings', () => {
  let domainId = 0

  beforeAll(async () => {
    setupTestDb()
    runMigrations()
    const now = new Date()
    const unix = Math.floor(now.getTime() / 1000)
    domainId = insertSeedDomains(1, now)[0] ?? 0
    const rawReportId = insertSeedReport({
      domainIndex: 0,
      reportIndex: 0,
      beginUnix: unix - 7200,
      endUnix: unix - 3600,
      now,
    })
    getDb()
      .insert(normalizedEvents)
      .values({
        rawReportId,
        domainId,
        ipAddressId: insertSeedIp(now, IP),
        spfResult: 'fail',
        dkimResult: 'fail',
        spfAuthResult: 'fail',
        spfAligned: false,
        dkimAligned: false,
        disposition: 'none',
        count: 5,
        reportBeginDate: unix - 7200,
        reportEndDate: unix - 3600,
        createdAt: now,
      })
      .run()
    await createOwnSender({ name: OWN.name, addresses: ['192.0.2.0/28'] })
  })

  it('names the source in the source lists and on its own page', async () => {
    expect(await getDomainSources(domainId)).toMatchObject([
      { sourceIp: IP, sender: OWN },
    ])
    expect(await getIpSources(ALL_TIME)).toMatchObject([
      { ip: IP, sender: OWN },
    ])
    expect((await getIpDetailPageData(IP, ALL_TIME, 'all')).sender).toEqual(OWN)
  })

  it('reads its failing mail as legitimate before enforcing', async () => {
    const readiness = await getEnforcementReadiness(domainId)
    expect(readiness.topFailingSources).toMatchObject([
      { sourceIp: IP, kind: 'legitimate', sender: OWN },
    ])
  })
})
