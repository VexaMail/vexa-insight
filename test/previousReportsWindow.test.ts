import { previousReportsWindow } from '@/utils/reports'
import { describe, expect, it } from 'vitest'

describe('previousReportsWindow', () => {
  it('returns the same number of whole days ending just before the current one', () => {
    const prev = previousReportsWindow(
      {
        from: new Date('2026-10-10T00:00:00Z'),
        to: new Date('2026-10-20T00:00:00Z'),
      },
      0,
    )
    expect(prev?.from?.toISOString()).toBe('2026-09-29T00:00:00.000Z')
    expect(prev?.to?.toISOString()).toBe('2026-10-09T23:59:59.000Z')
  })

  it('starts at midnight UTC whatever the time of day is now', () => {
    const prev = previousReportsWindow(
      { from: new Date('2026-10-14T00:00:00Z') },
      Date.parse('2026-10-20T12:00:00Z'),
    )
    expect(prev?.from?.toISOString()).toBe('2026-10-07T00:00:00.000Z')
    expect(prev?.to?.toISOString()).toBe('2026-10-13T23:59:59.000Z')
  })

  it('compares a picked day with the day before it', () => {
    const prev = previousReportsWindow(
      {
        from: new Date('2026-10-07T00:00:00Z'),
        to: new Date('2026-10-07T23:59:59Z'),
      },
      0,
    )
    expect(prev?.from?.toISOString()).toBe('2026-10-06T00:00:00.000Z')
    expect(prev?.to?.toISOString()).toBe('2026-10-06T23:59:59.000Z')
  })

  it('uses now as the end of an open-ended window and keeps other filters', () => {
    const now = Date.parse('2026-10-31T00:00:00Z')
    const prev = previousReportsWindow(
      { from: new Date('2026-10-01T00:00:00Z'), domain: 'example.com' },
      now,
    )
    expect(prev?.domain).toBe('example.com')
    expect(prev?.to?.toISOString()).toBe('2026-09-30T23:59:59.000Z')
  })

  it('has no previous window without a start', () => {
    expect(previousReportsWindow({}, 0)).toBeNull()
  })
})
