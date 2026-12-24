import { simulatePct } from '@/utils/enforcement'
import { describe, expect, it } from 'vitest'

const readiness = {
  failingMessages: 205,
  failingByKind: { legitimate: 5, forwarded: 100, unknown: 100 },
}

describe('simulatePct', () => {
  it.each([
    [0, 0, 0],
    [10, 21, 1],
    [100, 205, 5],
  ])('scales the failing mail at pct=%i', (pct, affected, legitimate) => {
    expect(simulatePct(readiness, pct)).toEqual({
      pct,
      affectedMessages: affected,
      legitimateMessagesAffected: legitimate,
    })
  })

  it('affects nothing when no message fails', () => {
    const none = {
      failingMessages: 0,
      failingByKind: { legitimate: 0, forwarded: 0, unknown: 0 },
    }
    expect(simulatePct(none, 50).affectedMessages).toBe(0)
  })
})
