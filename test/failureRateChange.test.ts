import type { DomainPeriodTotals } from '@/types/dashboard'
import { describe, expect, it } from 'vitest'
import { failureRateChange } from '../src/utils/dashboard/failureRateChange'

function change(current: [number, number], previous: [number, number]) {
  const totals = ([passed, total]: [number, number]) => ({ passed, total })
  return failureRateChange([
    { current: totals(current), previous: totals(previous) },
  ] as DomainPeriodTotals[])
}

describe('failureRateChange', () => {
  it('says nothing when the rate stays the same or rounds to no change', () => {
    expect(change([1000, 1000], [900, 900])).toBeNull()
    expect(change([99_990, 100_000], [100_000, 100_000])).toBeNull()
  })

  it('names the direction of a visible change', () => {
    expect(change([90, 100], [95, 100])).toMatchObject({
      title: 'Failure rate worsened',
      value: '+5.0 pts',
      direction: 'worse',
    })
    expect(change([95, 100], [90, 100])).toMatchObject({
      title: 'Failure rate improved',
      value: '-5.0 pts',
      direction: 'better',
    })
  })
})
