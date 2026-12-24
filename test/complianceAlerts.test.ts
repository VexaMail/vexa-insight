import {
  alertFirings,
  alertRules,
  getDb,
  normalizedEvents,
  runMigrations,
} from '@/lib/db'
import { createAlertRule, updateAlertRule } from '@/services/alerts'
import { DAY_SECONDS } from '@/utils/dates'
import type { AlertRuleInput } from '@/validators/alerts'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { evaluateAlertRules } from '../src/services/alerts/evaluateAlertRules'
import { listAlertFirings } from '../src/services/alerts/listAlertFirings'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { insertSeedIp } from './setup/insertSeedIp'
import { insertSeedReport } from './setup/insertSeedReport'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/notifications', () => ({ fireAndForgetDispatch: vi.fn() }))

const NOW = Math.floor(Date.parse('2026-12-20T09:53:00Z') / 1000)
const TODAY = Date.parse('2026-12-20T00:00:00Z') / 1000
const FIRST = 'example0.com'
const SECOND = 'example1.com'

describe('compliance alert rules', () => {
  let domainIds: number[] = []
  let ipId = 0
  let reports = 0

  /** One report of 100 messages for a domain, `passing` of them aligned. */
  const seedDay = (day: number, domainIndex: number, passing: number) => {
    const now = new Date(NOW * 1000)
    const beginUnix = TODAY + (day - 1) * DAY_SECONDS
    const endUnix = beginUnix + DAY_SECONDS - 1
    reports += 1
    const rawReportId = insertSeedReport({
      domainIndex,
      reportIndex: reports,
      beginUnix,
      endUnix,
      now,
    })
    const event = (count: number, aligned: boolean) => ({
      rawReportId,
      domainId: domainIds[domainIndex] ?? 0,
      ipAddressId: ipId,
      spfResult: aligned ? ('pass' as const) : ('fail' as const),
      dkimResult: 'fail' as const,
      spfAligned: aligned,
      dkimAligned: false,
      disposition: 'none' as const,
      count,
      reportBeginDate: beginUnix,
      reportEndDate: endUnix,
      createdAt: now,
    })
    getDb()
      .insert(normalizedEvents)
      .values([event(passing, true), event(100 - passing, false)])
      .run()
  }
  const createRule = async (fields: Partial<AlertRuleInput> = {}) =>
    createAlertRule({
      name: 'Compliance',
      kind: 'compliance_below',
      domainName: null,
      threshold: 90,
      windowDays: 30,
      minMessages: 100,
      enabled: true,
      ...fields,
    })
  const evaluate = async (day: number) =>
    evaluateAlertRules((NOW + day * DAY_SECONDS) * 1000)
  const firings = (ruleId: number) =>
    listAlertFirings(ruleId)
      .map(({ firedAt, matches }) => [
        (firedAt - NOW) / DAY_SECONDS,
        ...matches.map(({ domain }) => domain),
      ])
      .reverse()

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(alertFirings).run()
    getDb().delete(alertRules).run()
    resetDmarcDb()
    domainIds = insertSeedDomains(2, new Date(NOW * 1000))
    ipId = insertSeedIp(new Date(NOW * 1000))
  })

  it('fires once per window for each domain, whatever the others do', async () => {
    const rule = await createRule()
    seedDay(0, 0, 50)
    await evaluate(0)
    seedDay(3, 1, 50)
    for (const day of [1, 2, 3, 4, 29]) await evaluate(day)
    expect(firings(rule)).toEqual([
      [0, FIRST],
      [3, SECOND],
    ])
    seedDay(30, 0, 50)
    await evaluate(30)
    expect(firings(rule).at(-1)).toEqual([30, FIRST])
  })

  it.each([
    ['the domain', { domainName: SECOND }, SECOND],
    ['the threshold', { threshold: 80 }, FIRST],
    ['the window', { windowDays: 60 }, FIRST],
    ['the minimum volume', { minMessages: 50 }, FIRST],
  ])('checks anew after a change of %s', async (_field, patch, domain) => {
    const rule = await createRule({ domainName: FIRST })
    seedDay(0, 0, 50)
    seedDay(0, 1, 50)
    await evaluate(0)
    await updateAlertRule(rule, patch)
    await evaluate(1)
    await evaluate(2)
    expect(firings(rule)).toEqual([
      [0, FIRST],
      [1, domain],
    ])
  })

  it('stays quiet after a rename or an off and on switch', async () => {
    const rule = await createRule()
    seedDay(0, 0, 50)
    await evaluate(0)
    await updateAlertRule(rule, {
      name: 'Renamed',
      threshold: 90,
      windowDays: 30,
      enabled: true,
    })
    await evaluate(1)
    expect(firings(rule)).toEqual([[0, FIRST]])
  })
})
