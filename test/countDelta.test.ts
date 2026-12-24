import { countDelta } from '@/utils/dashboard'
import { describe, expect, it } from 'vitest'

describe('countDelta', () => {
  it('does not round a small change away', () => {
    expect(countDelta({ current: 100_040, previous: 100_000 })).toBe('+<0.1%')
    expect(countDelta({ current: 99_960, previous: 100_000 })).toBe('-<0.1%')
    expect(countDelta({ current: 100_000, previous: 100_000 })).toBe('0.0%')
  })

  it('compares low rates before rounding them', () => {
    expect(countDelta({ current: 0.14, previous: 0.06 })).toBe('+133.3%')
  })

  it('has no change without a baseline', () => {
    expect(countDelta({ current: 5, previous: 0 })).toBeNull()
    expect(countDelta({ current: 5, previous: null })).toBeNull()
  })
})
