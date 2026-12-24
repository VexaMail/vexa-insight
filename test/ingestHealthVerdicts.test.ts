import { computeNextScheduledRun } from '@/utils/dates'
import {
  freshnessVerdict,
  mailboxesVerdict,
  overallIngestVerdict,
  processingVerdict,
  schedulerVerdict,
} from '@/utils/ingest'
import { describe, expect, it } from 'vitest'

const at = (iso: string) => new Date(iso)

const runs = {
  lastRunAt: at('2026-10-19T03:00:00'),
  lastRunSuccess: true,
  lastProcessed: 3,
  lastIngested: 3,
  lastErrorCount: 0,
  lastErrorSummary: null,
  lastDurationMs: 4000,
  lastSuccessAt: at('2026-10-19T03:00:00'),
  failedRuns24h: 0,
  runs24h: 24,
}

describe('computeNextScheduledRun', () => {
  const now = at('2026-10-19T03:07:30')

  it.each([
    [15, '2026-10-19T03:01:02', '2026-10-19T03:16:00'],
    [45, '2026-10-19T03:00:59', '2026-10-19T03:45:00'],
    [1440, '2026-10-19T03:00:10', '2026-10-20T03:00:00'],
  ])('is %i minutes after the last run started', (interval, last, next) => {
    expect(computeNextScheduledRun(now, interval, at(last))).toEqual(at(next))
  })

  it.each([
    ['without a run yet', null],
    ['when a run is overdue', at('2026-10-19T01:00:00')],
    ['when the clock was set back', at('2026-10-20T00:00:00')],
  ])('is the next minute %s', (_name, last) => {
    expect(computeNextScheduledRun(now, 60, last)).toEqual(
      at('2026-10-19T03:08:00'),
    )
  })
})

describe('ingest health verdicts', () => {
  it('does not read an idle scheduler as healthy', () => {
    expect(schedulerVerdict({ scheduler: 'idle', isRunning: false }).tone).toBe(
      'unknown',
    )
    expect(
      schedulerVerdict({ scheduler: 'stale', isRunning: false }).tone,
    ).toBe('danger')
  })

  it('fails a mailbox whose newest event is an error', () => {
    const verdict = mailboxesVerdict([
      {
        id: 1,
        name: 'reports@example.com',
        lastSuccessAt: at('2026-10-18T10:00:00'),
        lastErrorAt: at('2026-10-19T02:00:00'),
        lastError: 'AUTHENTICATIONFAILED',
      },
    ])
    expect(verdict).toEqual({ tone: 'danger', label: '1 of 1 failing' })
  })

  it('warns when a run of the last day failed even if the last one passed', () => {
    expect(processingVerdict({ ...runs, failedRuns24h: 2 }).tone).toBe(
      'warning',
    )
    expect(processingVerdict(runs).tone).toBe('success')
  })

  it('flags data that stopped arriving', () => {
    const now = at('2026-10-19T04:00:00')
    const stale = {
      lastIngestedAt: at('2026-10-16T04:00:00'),
      lastPeriodEnd: null,
    }
    expect(freshnessVerdict(stale, now).tone).toBe('warning')
  })

  it('lets the worst dimension decide the overall state', () => {
    const ok = { tone: 'success', label: '' } as const
    const bad = { tone: 'danger', label: '' } as const
    expect(overallIngestVerdict([ok, ok, bad, ok]).tone).toBe('danger')
    expect(overallIngestVerdict([ok, ok, ok, ok]).tone).toBe('success')
    expect(
      overallIngestVerdict([
        { tone: 'unknown', label: '' },
        { tone: 'unknown', label: '' },
      ]).label,
    ).toBe('Not configured')
  })
})
