import { describe, expect, it } from 'vitest'
import { formatShortDate } from '../src/formatters/formatShortDate'

describe('formatShortDate', () => {
  it('shortens an ISO day', () => {
    expect(formatShortDate('2026-11-03')).toBe('Nov 3')
  })
  it('leaves other text alone', () => {
    expect(formatShortDate('Mon')).toBe('Mon')
    expect(formatShortDate('2026-13-01')).toBe('2026-13-01')
    expect(formatShortDate('2026-02-30')).toBe('2026-02-30')
    expect(formatShortDate('2026-11-03garbage')).toBe('2026-11-03garbage')
  })
})
