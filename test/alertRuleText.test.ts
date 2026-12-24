import type { AlertRule } from '@/types/alerts'
import type { AlertRuleFormState } from '@/types/settings'
import {
  describeAlertMatch,
  describeAlertRule,
  toAlertRulePayload,
} from '@/utils/settings'
import { alertRuleInputSchema } from '@/validators/alerts'
import { describe, expect, it } from 'vitest'

const FORM: AlertRuleFormState = {
  name: ' New senders ',
  kind: 'new_source',
  domainName: '',
  threshold: '',
  windowDays: '7',
  minMessages: '100',
  enabled: true,
}
const MATCH = {
  domain: 'example.com',
  ip: '203.0.113.9',
  firstReportDate: '2026-12-17',
  messages: 1200,
  currentRate: 25,
}

describe('new-source rules in Settings', () => {
  it('sends no threshold, which the API accepts', () => {
    const payload = toAlertRulePayload(FORM)
    expect(payload).toEqual({
      ok: true,
      data: {
        name: 'New senders',
        kind: 'new_source',
        domainName: null,
        windowDays: 7,
        minMessages: 100,
        enabled: true,
      },
    })
    expect(
      alertRuleInputSchema.safeParse(payload.ok ? payload.data : null).success,
    ).toBe(true)
  })

  it('still asks a compliance rule for its threshold', () => {
    expect(toAlertRulePayload({ ...FORM, kind: 'compliance_drop' })).toEqual({
      ok: false,
      message: 'Threshold must be above 0 and at most 100.',
    })
  })

  it('describes the rule by its volume and window', () => {
    const rule = {
      kind: 'new_source',
      domainName: null,
      threshold: 10,
      windowDays: 7,
      minMessages: 1000,
    } as AlertRule
    expect(describeAlertRule(rule)).toBe(
      'any domain: a source new within a 7-day window sends at least 1,000 messages',
    )
  })

  it.each([
    {
      match: MATCH,
      text: '25% DMARC pass, first report 2026-12-17, 1,200 messages',
    },
    {
      match: { ...MATCH, firstReportDate: null, messages: 1 },
      text: '25% DMARC pass, 1 message',
    },
    {
      match: {
        domain: 'example.com',
        currentRate: 80,
        previousRate: 95,
        messages: 1000,
      },
      text: '80% DMARC pass, was 95%, 1,000 messages',
    },
    {
      match: {
        domain: 'example.com',
        currentRate: 80,
        previousRate: null,
        messages: 1000,
      },
      text: '80% DMARC pass, 1,000 messages',
    },
  ])('describes a match as "$text"', ({ match, text }) => {
    expect(describeAlertMatch(match)).toBe(text)
  })
})
