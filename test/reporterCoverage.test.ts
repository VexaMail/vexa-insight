import { summarizeReporterCoverage } from '@/utils/gaps'
import { describe, expect, it } from 'vitest'

const DAY = 86_400
const NOW = 100 * DAY

describe('summarizeReporterCoverage', () => {
  it('flags a daily reporter that stopped, not a sporadic one', () => {
    const daily = Array.from({ length: 20 }, (_, i) => ({
      orgName: 'receiver-a',
      endDate: NOW - (10 + i) * DAY,
    }))
    const sporadic = [
      { orgName: 'receiver-b', endDate: NOW - 12 * DAY },
      { orgName: 'receiver-b', endDate: NOW - 45 * DAY },
    ]
    const fresh = [{ orgName: 'receiver-c', endDate: NOW - DAY }]

    const coverage = summarizeReporterCoverage(
      [...daily, ...sporadic, ...fresh],
      NOW,
    )

    expect(
      coverage.map(({ orgName, daysSilent, silent, recentReportCount }) => ({
        orgName,
        daysSilent,
        silent,
        recentReportCount,
      })),
    ).toEqual([
      {
        orgName: 'receiver-c',
        daysSilent: 1,
        silent: false,
        recentReportCount: 1,
      },
      {
        orgName: 'receiver-a',
        daysSilent: 10,
        silent: true,
        recentReportCount: 20,
      },
      {
        orgName: 'receiver-b',
        daysSilent: 12,
        silent: false,
        recentReportCount: 1,
      },
    ])
  })

  const every = (days: number, count: number, daysAgo: number) =>
    Array.from({ length: count }, (_, i) => ({
      orgName: 'receiver-a',
      endDate: NOW - (daysAgo + i * days) * DAY,
    }))

  it.each([
    // what, days between reports, reports, days since the last, silent
    ['daily, at the threshold', 1, 20, 3, false],
    ['daily, past it', 1, 20, 4, true],
    ['every four days, past the daily threshold', 4, 8, 8, false],
    ['every four days, past twice its gap', 4, 8, 9, true],
    ['seven reports a month', 1, 7, 10, true],
    ['six reports a month', 1, 6, 10, false],
    ['many reports, all on one day', 0, 20, 10, false],
  ])('judges a receiver %s', (_what, ...[gap, count, daysAgo, silent]) => {
    const [row] = summarizeReporterCoverage(every(gap, count, daysAgo), NOW)
    expect(row?.silent).toBe(silent)
  })

  it('counts several reports on one day as one step of the rhythm', () => {
    const weekly = every(7, 4, 5)
    const [row] = summarizeReporterCoverage([...weekly, ...weekly], NOW)
    expect(row).toMatchObject({ typicalGapDays: 7, silent: false })
  })
})
