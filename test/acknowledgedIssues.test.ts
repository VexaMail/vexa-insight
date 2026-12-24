import {
  getDb,
  issueEvents,
  jobRuns,
  pollStatus,
  runMigrations,
} from '@/lib/db'
import { getIssueQueue } from '@/services/dashboard'
import { recordIssueEvent } from '@/services/issues'
import type { DomainPeriodTotals } from '@/types/dashboard'
import type { IssueState } from '@/types/issues'
import { endAcknowledgement, resolveTriageWindow } from '@/utils/dashboard'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { domainComplianceAction } from '../src/utils/dashboard/domainComplianceAction'
import { silentDomainAction } from '../src/utils/dashboard/silentDomainAction'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  canSeeMailboxActivity: vi.fn(async () => Promise.resolve(true)),
  getAllowedDomainIds: vi.fn(async () => Promise.resolve(null)),
  getAllowedDomainNames: vi.fn(async () => Promise.resolve(null)),
  getSession: vi.fn(async () => Promise.resolve(null)),
}))
vi.mock('@/services/config', () => ({
  getConfig: () => ({ ingestionIntervalMinutes: 60, imapAccounts: [] }),
}))

const HOUR = 3_600_000
const START = Date.parse('2026-01-15T12:00:00Z')

describe('an acknowledged ingestion failure', () => {
  const addRun = (hour: number, success: boolean) => {
    const at = new Date(START + hour * HOUR)
    getDb()
      .insert(jobRuns)
      .values({ runAt: at, completedAt: at, success })
      .run()
    getDb().delete(pollStatus).run()
    getDb().insert(pollStatus).values({ id: 1, lastCheck: at }).run()
  }
  const acknowledge = async (hour: number) =>
    recordIssueEvent(
      { issueKey: 'ingestion:failing', action: 'acknowledge', actor: null },
      START + hour * HOUR,
    )
  const stateAt = async (hour: number) => {
    const now = new Date(START + hour * HOUR)
    const { issues } = await getIssueQueue({ days: 7, now })
    return issues.find(({ id }) => id === 'ingestion:failing')?.state
  }

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(issueEvents).run()
    getDb().delete(pollStatus).run()
    getDb().delete(jobRuns).run()
  })

  it('returns when ingestion fails again after a successful run', async () => {
    addRun(0, true)
    addRun(1, false)
    await acknowledge(2)
    addRun(3, false)
    expect(await stateAt(4)).toBe('acknowledged')
    addRun(5, true)
    addRun(6, false)
    expect(await stateAt(7)).toBe('active')
  })

  it('holds while no run has ever succeeded', async () => {
    addRun(1, false)
    await acknowledge(2)
    addRun(3, false)
    expect(await stateAt(4)).toBe('acknowledged')
  })
})

describe('endAcknowledgement', () => {
  const DAY = 86_400
  const today = 20_000
  const window = resolveTriageWindow({
    days: 30,
    now: new Date(today * DAY * 1000),
  })
  const domain = (lastReportDay: number): DomainPeriodTotals => ({
    domainId: 1,
    domainName: 'example.com',
    createdAtMs: 0,
    lastReportDay,
    current: { total: 1000, passed: 100 },
    previous: { total: 1000, passed: 100 },
  })
  const status = (
    item: ReturnType<typeof silentDomainAction>,
    ackDay: number,
  ) => {
    if (!item) throw new Error('no issue')
    const state: IssueState = {
      issueKey: item.id,
      status: 'acknowledged',
      snoozedUntil: null,
      lastNote: null,
      actorName: 'operator',
      updatedAt: ackDay * DAY,
    }
    return endAcknowledgement(item, state, today * DAY)?.status
  }

  it('ends for a silent domain that reported since', () => {
    // Silent since four days after the last report.
    const item = silentDomainAction(domain(today - 10), window, today)
    expect(status(item, today - 5)).toBe('acknowledged')
    expect(status(item, today - 7)).toBe('open')
  })

  it('ends for low compliance after 30 days', () => {
    const item = domainComplianceAction(domain(today), true)
    expect(status(item, today - 29)).toBe('acknowledged')
    expect(status(item, today - 31)).toBe('open')
  })
})
