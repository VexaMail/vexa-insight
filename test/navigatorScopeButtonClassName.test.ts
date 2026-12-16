import { navigatorScopeButtonClassName } from '@/utils/ui'
import { describe, expect, it } from 'vitest'

describe('navigatorScopeButtonClassName', () => {
  it.each([true, false])('uses design tokens only (active=%s)', (active) => {
    expect(navigatorScopeButtonClassName(active)).not.toMatch(/zinc/)
  })

  it('gives the selected scope a background the navigator bar does not have', () => {
    expect(navigatorScopeButtonClassName(true)).toContain('bg-card')
    expect(navigatorScopeButtonClassName(false)).not.toContain('bg-')
  })
})
