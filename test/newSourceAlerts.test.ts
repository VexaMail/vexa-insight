import { getDb, normalizedEvents, runMigrations } from '@/lib/db'
import { createAlertRule, deleteAlertRule } from '@/services/alerts'
import { createOwnSender } from '@/services/senders'
import { setSourceReview } from '@/services/source-reviews'
import { DAY_SECONDS } from '@/utils/dates'
import type { AlertRuleInput } from '@/validators/alerts'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { evaluateAlertRules } from '../src/services/alerts/evaluateAlertRules'
import { listAlertFirings } from '../src/services/alerts/listAlertFirings'
import { listAlertRules } from '../src/services/alerts/listAlertRules'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { insertSeedIp } from './setup/insertSeedIp'
import { insertSeedReport } from './setup/insertSeedReport'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const dispatch = vi.hoisted(() => vi.fn())
vi.mock('@/services/notifications', () => ({ fireAndForgetDispatch: dispatch }))

const NOW = Math.floor(Date.parse('2026-12-20T09:53:00Z') / 1000)
const TODAY = Date.parse('2026-12-20T00:00:00Z') / 1000
const KNOWN_IP = '203.0.113.1'
const NEW_IP = '203.0.113.9'
const DOMAIN = 'example0.com'

describe('new source alert rules', () => {
  let domainIds: number[] = []
  let reports = 0
  const ips = new Map<string, number>()

  const seed = (
    daysAgo: number,
    ip: string,
    count: number,
    { domainIndex = 0, aligned = false } = {},
  ) => {
    const now = new Date(NOW * 1000)
    const ipId = ips.get(ip) ?? insertSeedIp(now, ip)
    ips.set(ip, ipId)
    const beginUnix = TODAY - daysAgo * DAY_SECONDS
    const endUnix = beginUnix + DAY_SECONDS - 1
    reports += 1
    const rawReportId = insertSeedReport({
      domainIndex,
      reportIndex: reports,
      beginUnix,
      endUnix,
      now,
    })
    getDb()
      .insert(normalizedEvents)
      .values({
        rawReportId,
        domainId: domainIds[domainIndex] ?? 0,
        ipAddressId: ipId,
        spfResult: 'fail',
        dkimResult: 'fail',
        spfAligned: aligned,
        dkimAligned: false,
        disposition: 'none',
        count,
        reportBeginDate: beginUnix,
        reportEndDate: endUnix,
        createdAt: now,
      })
      .run()
  }
  const createRule = async (fields: Partial<AlertRuleInput> = {}) =>
    createAlertRule({
      name: 'New senders',
      kind: 'new_source',
      domainName: null,
      threshold: 10,
      windowDays: 7,
      minMessages: 100,
      enabled: true,
      ...fields,
    })
  const evaluate = async (daysLater = 0) =>
    evaluateAlertRules((NOW + daysLater * DAY_SECONDS) * 1000)
  const firedIps = (ruleId: number) =>
    listAlertFirings(ruleId).map(({ matches }) =>
      matches.map((match) => ('ip' in match ? match.ip : null)),
    )

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(async () => {
    for (const { id } of await listAlertRules()) await deleteAlertRule(id)
    resetDmarcDb()
    ips.clear()
    dispatch.mockReset()
    domainIds = insertSeedDomains(2, new Date(NOW * 1000))
    seed(30, KNOWN_IP, 500)
    seed(2, KNOWN_IP, 500)
  })

  it('fires with the numbers of the address and keeps the firing', async () => {
    const id = await createRule()
    seed(3, NEW_IP, 90)
    seed(2, NEW_IP, 30, { aligned: true })

    expect(await evaluate()).toEqual([id])
    const source = {
      domain: DOMAIN,
      ip: NEW_IP,
      firstReportDate: '2026-12-17',
      messages: 120,
      currentRate: 25,
    }
    expect(dispatch.mock.calls).toEqual([
      [
        'new_source.detected',
        {
          rule: {
            id,
            name: 'New senders',
            kind: 'new_source',
            windowDays: 7,
            minMessages: 100,
          },
          sources: [source],
          sourceCount: 1,
        },
      ],
    ])
    expect(listAlertFirings(id)).toMatchObject([
      { firedAt: NOW, matches: [source] },
    ])
    expect((await listAlertRules())[0]?.lastFiredAt).toBe(NOW)
  })

  it('announces an address once, and the next one the day after', async () => {
    const id = await createRule()
    seed(2, NEW_IP, 200)
    await evaluate()
    expect(await evaluate(1)).toEqual([])
    seed(0, '203.0.113.10', 200)
    expect(await evaluate(1)).toEqual([id])
    expect(firedIps(id)).toEqual([['203.0.113.10'], [NEW_IP]])
  })

  it('waits until the address reaches the minimum volume', async () => {
    const id = await createRule()
    seed(2, NEW_IP, 99)
    expect(await evaluate()).toEqual([])
    seed(1, NEW_IP, 1)
    expect(await evaluate()).toEqual([id])
  })

  it('leaves out a domain without reports before the window', async () => {
    await createRule()
    seed(2, NEW_IP, 200, { domainIndex: 1 })
    expect(await evaluate()).toEqual([])
  })

  it('counts an address as new per domain and keeps to the rule’s', async () => {
    seed(30, NEW_IP, 200, { domainIndex: 1 })
    seed(2, KNOWN_IP, 200, { domainIndex: 1 })
    const all = await createRule()
    const first = await createRule({ domainName: DOMAIN })
    expect(await evaluate()).toEqual([all])
    expect(listAlertFirings(all)[0]?.matches).toMatchObject([
      { domain: 'example1.com', ip: KNOWN_IP },
    ])
    expect(listAlertFirings(first)).toEqual([])
  })

  it('leaves out reviewed sources and the operator’s own servers', async () => {
    await createRule()
    seed(2, '192.0.2.200', 200)
    seed(2, '198.51.100.7', 200)
    await setSourceReview({
      ip: '192.0.2.200',
      domainName: DOMAIN,
      verdict: 'forwarder',
      note: null,
      actor: { id: 'u1', name: 'user@example.com' },
    })
    await createOwnSender({ name: 'Mail', addresses: ['198.51.100.0/24'] })
    expect(await evaluate()).toEqual([])
  })

  it('keeps every address and sends the busiest 50', async () => {
    const id = await createRule()
    for (let i = 0; i < 51; i++) seed(2, `192.0.2.${String(i)}`, 200 + i)
    await evaluate()
    expect(firedIps(id)[0]).toHaveLength(51)
    const payload = dispatch.mock.lastCall?.[1] as
      { sources: unknown[]; sourceCount: number } | undefined
    expect(payload?.sourceCount).toBe(51)
    expect(payload?.sources).toHaveLength(50)
    expect(payload?.sources[0]).toMatchObject({ ip: '192.0.2.50' })
    expect(await evaluate(1)).toEqual([])
  })

  it('sees a report that arrives a day late with a one-day window', async () => {
    const id = await createRule({ windowDays: 1 })
    seed(2, NEW_IP, 200)
    expect(await evaluate()).toEqual([id])
  })
})
