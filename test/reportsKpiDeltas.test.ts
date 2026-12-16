import { deltaDirection, reportsKpiDeltas } from '@/utils/reports'
import { describe, expect, it } from 'vitest'

const summary = (n: number, failing: number) => ({
  reports: n,
  reporters: n,
  domains: 1,
  messages: n * 10,
  failingMessages: failing,
})

describe('reportsKpiDeltas', () => {
  it('compares each figure with the previous window', () => {
    const d = reportsKpiDeltas(summary(15, 30), summary(10, 50))
    expect(d.reports).toBe('+50.0%')
    expect(d.failing).toBe('-60.0%')
  })

  it('has no delta without a usable baseline', () => {
    expect(reportsKpiDeltas(summary(5, 0), null).reports).toBeNull()
    expect(reportsKpiDeltas(summary(5, 0), summary(0, 0)).reports).toBeNull()
  })

  it('has no failure-rate delta when either window is empty or the baseline is zero', () => {
    expect(reportsKpiDeltas(summary(0, 0), summary(10, 50)).failing).toBeNull()
    expect(reportsKpiDeltas(summary(10, 50), summary(0, 0)).failing).toBeNull()
    expect(reportsKpiDeltas(summary(10, 50), summary(10, 0)).failing).toBeNull()
  })

  it('compares low failure rates before rounding them', () => {
    // 0.2% against 0.1%: both would round to 0% or 1% as shown figures.
    expect(reportsKpiDeltas(summary(1000, 20), summary(1000, 10)).failing).toBe(
      '+100.0%',
    )
  })
})

describe('deltaDirection', () => {
  it('colours by sign only when a rise is bad', () => {
    expect(deltaDirection('+5.0%', true)).toBe('worse')
    expect(deltaDirection('-5.0%', true)).toBe('better')
    expect(deltaDirection('-5.0%', false)).toBe('neutral')
  })
})
