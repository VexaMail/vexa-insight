import {
  alertRuleInputSchema,
  alertRuleUpdateSchema,
} from '@/validators/alerts'
import { webhookEndpointUpdateSchema } from '@/validators/webhooks'
import { describe, expect, it } from 'vitest'

describe('partial admin updates', () => {
  it('leaves out every alert rule field the request does not send', () => {
    expect(alertRuleUpdateSchema.parse({ enabled: false })).toEqual({
      enabled: false,
    })
  })

  it('does not re-enable a paused webhook that is renamed', () => {
    expect(webhookEndpointUpdateSchema.parse({ name: 'Ops' })).toEqual({
      name: 'Ops',
    })
  })

  it('still fills the defaults of a new alert rule', () => {
    expect(
      alertRuleInputSchema.parse({
        name: 'Drop',
        kind: 'compliance_drop',
        threshold: 10,
      }),
    ).toMatchObject({
      domainName: null,
      windowDays: 7,
      minMessages: 100,
      enabled: true,
    })
  })
})
