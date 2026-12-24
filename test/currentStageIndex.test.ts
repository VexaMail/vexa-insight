import { describe, expect, it } from 'vitest'
import { currentStageIndex } from '../src/utils/domains/currentStageIndex'

const TOO_LITTLE = 'insufficient-data'

describe('currentStageIndex', () => {
  it.each([
    [null, null, TOO_LITTLE, 0],
    ['none', null, TOO_LITTLE, 0],
    ['none', null, 'ready', 3],
    ['quarantine', 25, 'ready', 3],
    ['quarantine', 100, 'ready', 4],
    ['quarantine', null, TOO_LITTLE, 4],
    ['reject', 50, 'ready', 4],
    ['reject', 100, 'ready', 5],
    ['reject', null, TOO_LITTLE, 5],
    ['none', null, 'fix-first', 2],
    ['reject', null, 'fix-first', 2],
  ] as const)(
    'p=%s pct=%s with %s is step %i',
    (policy, pct, verdict, step) => {
      expect(currentStageIndex(policy, pct, verdict)).toBe(step)
    },
  )
})
