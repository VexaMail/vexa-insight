import { describe, expect, it } from 'vitest'
import { buildSpfEvaluationIdentity } from '../src/services/diagnostics/spfEvaluation/buildSpfEvaluationIdentity'
import { evaluateDomainSpf } from '../src/services/diagnostics/spfEvaluation/evaluateDomainSpf'
import { spfEvaluationInputSchema } from '../src/validators/diagnostics/spfEvaluationInputSchema'
import { createSpfZoneResolver } from './setup/createSpfZoneResolver'

const domain = 'example.com'

describe('evaluateDomainSpf', () => {
  it('rejects a sender outside the monitored domain without a query', async () => {
    const resolver = createSpfZoneResolver({})
    const outcome = await evaluateDomainSpf(
      domain,
      { ip: '8.8.8.8', sender: 'a@example.net' },
      resolver,
    )
    expect(outcome).toMatchObject({ ok: false })
    expect(resolver.queries).toEqual([])
  })

  it('rejects a private client address', async () => {
    const outcome = await evaluateDomainSpf(
      domain,
      { ip: '10.0.0.1' },
      createSpfZoneResolver({}),
    )
    expect(outcome).toMatchObject({ ok: false })
  })

  it('evaluates a subdomain sender from a public address', async () => {
    const outcome = await evaluateDomainSpf(
      'Example.com',
      { ip: '8.8.8.8', sender: 'bounce@mail.example.com' },
      createSpfZoneResolver({ 'TXT mail.example.com': [['v=spf1 -all']] }),
    )
    expect(outcome.ok && outcome.evaluation.result).toBe('fail')
  })
})

describe('buildSpfEvaluationIdentity', () => {
  it('defaults to the postmaster and the sender domain as HELO', () => {
    expect(buildSpfEvaluationIdentity(domain, { ip: '192.0.2.1' })).toEqual({
      ip: '192.0.2.1',
      sender: 'postmaster@example.com',
      helo: domain,
    })
    expect(
      buildSpfEvaluationIdentity(domain, {
        ip: '192.0.2.1',
        sender: '@a.example.com',
      }).sender,
    ).toBe('postmaster@a.example.com')
  })
})

describe('spfEvaluationInputSchema', () => {
  it.each([
    [{ ip: '192.0.2.1' }, true],
    [
      { ip: '2001:db8::1', sender: 'a@example.com', helo: 'mx.example.com' },
      true,
    ],
    [{ ip: 'example.com' }, false],
    [{ ip: '192.0.2.1', sender: 'no-at-sign' }, false],
    [{ ip: '192.0.2.1', helo: 'two words' }, false],
  ])('validates %o', (input, valid) => {
    expect(spfEvaluationInputSchema.safeParse(input).success).toBe(valid)
  })
})
