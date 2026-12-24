import {
  diagnosticsChanges,
  domainDiagnostics,
  domains,
  getDb,
  runMigrations,
} from '@/lib/db'
import { getDomainHealthTimeline } from '@/services/timeline'
import type {
  DiagnosticsFindingSeverity,
  DiagnosticsOverviewCheck,
} from '@/types/diagnostics'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { storeDiagnosticsOverviewCheck } from '../src/services/diagnostics/storeDiagnosticsOverviewCheck'
import { insertSeedDomains } from './setup/insertSeedDomains'
import { setupTestDb } from './setup/setupTestDb'

const DAY_ONE = Date.parse('2026-09-01T04:00:00Z')
const HOUR_MS = 3_600_000

describe('diagnostics changes', () => {
  let domainId = 0

  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    getDb().delete(diagnosticsChanges).run()
    getDb().delete(domainDiagnostics).run()
    getDb().delete(domains).run()
    domainId = insertSeedDomains(1, new Date(DAY_ONE))[0] ?? 0
  })

  function run(
    hour: number,
    severity: DiagnosticsFindingSeverity,
    options: { resolved?: boolean; isIncomplete?: boolean } = {},
  ): void {
    const check: DiagnosticsOverviewCheck = {
      checkedAt: new Date(DAY_ONE + hour * HOUR_MS).toISOString(),
      resolved: options.resolved ?? true,
      grade: 'B',
      percentage: 70,
      protocols: [
        {
          id: 'dmarc',
          protocol: 'DMARC',
          severity,
          state: `found ${severity}`,
          tileValue: severity,
        },
      ],
    }
    storeDiagnosticsOverviewCheck(domainId, check, options.isIncomplete)
  }

  async function history(): Promise<string[]> {
    const { events } = await getDomainHealthTimeline(
      'example0.com',
      30,
      DAY_ONE + 48 * HOUR_MS,
    )
    return events.map((event) => `${event.title}: ${event.detail ?? ''}`)
  }

  it('says that a fix worked and that it came undone', async () => {
    run(0, 'high')
    run(1, 'high')
    expect(await history()).toEqual([])
    run(2, 'low')
    run(3, 'pass')
    run(4, 'critical')
    expect(await history()).toEqual([
      'DMARC check got worse: found pass → found critical',
      'DMARC check now passes: found low → found pass',
      'DMARC check improved: found high → found low',
    ])
  })

  it('compares with the last run that says something', async () => {
    run(0, 'high')
    run(1, 'critical', { resolved: false })
    run(2, 'critical', { isIncomplete: true })
    run(3, 'pass')
    expect(await history()).toEqual([
      'DMARC check now passes: found high → found pass',
    ])
  })

  it('leaves out a run that ends after a newer one', async () => {
    run(0, 'high')
    run(2, 'pass')
    run(1, 'high')
    run(3, 'pass')
    expect(await history()).toHaveLength(1)
  })
})
