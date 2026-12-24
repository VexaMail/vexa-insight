// @vitest-environment jsdom
import type { AlertRule } from '@/types/alerts'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AlertRuleList } from '../src/components/settings/AlertRuleList'
import type { AlertRuleListProps } from '../src/components/settings/AlertRuleListProps'

const RULE: AlertRule = {
  id: 1,
  name: 'Drop',
  kind: 'compliance_drop',
  domainName: null,
  threshold: 10,
  windowDays: 90,
  minMessages: 100,
  enabled: true,
  lastFiredAt: null,
}

function shown(rule: Partial<AlertRule>, reportDays: number) {
  const rules = {
    collection: { items: [{ ...RULE, ...rule }] },
    editor: { openEdit: vi.fn() },
    actions: {},
  } as unknown as AlertRuleListProps['rules']
  render(<AlertRuleList rules={rules} reportDays={reportDays} />)
  return screen.queryByText(/may never fire/)?.textContent
}

describe('alert rule retention warning', () => {
  afterEach(cleanup)

  it('warns when reports are deleted before a drop rule compares them', () => {
    expect(shown({}, 90)).toContain('compares 180 days')
  })

  it.each([
    ['everything is kept', {}, 0],
    ['both windows are kept', {}, 180],
    ['the rule needs one window', { kind: 'compliance_below' as const }, 90],
  ])('says nothing when %s', (_case, rule, reportDays) => {
    expect(shown(rule, reportDays)).toBeUndefined()
  })
})
