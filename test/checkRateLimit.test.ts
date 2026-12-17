import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { checkRateLimit } from '../src/utils/rateLimit/checkRateLimit'
import { PRUNE_INTERVAL } from '../src/utils/rateLimit/pruneInterval'
import { store } from '../src/utils/rateLimit/store'

describe('checkRateLimit', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    store.clear()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('refuses past the limit and allows again once the window ends', () => {
    expect(checkRateLimit('a', 1, 1000)).toBe(true)
    expect(checkRateLimit('a', 1, 1000)).toBe(false)
    vi.advanceTimersByTime(1000)
    expect(checkRateLimit('a', 1, 1000)).toBe(true)
  })

  it('drops ended windows but keeps the running ones', () => {
    checkRateLimit('running', 1, 60_000)
    for (let i = 2; i < PRUNE_INTERVAL; i += 1) {
      checkRateLimit(`old-${String(i)}`, 1, 1000)
    }
    vi.advanceTimersByTime(1000)
    checkRateLimit('new', 1, 1000)
    expect([...store.keys()]).toEqual(['running', 'new'])
  })
})
