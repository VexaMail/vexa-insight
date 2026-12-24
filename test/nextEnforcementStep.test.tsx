// @vitest-environment jsdom
import { EnforcementStageTrack } from '@/components/enforcement'
import type { PublishedDmarcPolicy } from '@/types/domains'
import type { EnforcementReadiness } from '@/types/enforcement'
import { nextEnforcementStep } from '@/utils/domains'
import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

function policy(
  fields: Partial<PublishedDmarcPolicy> = {},
): PublishedDmarcPolicy {
  return {
    policy: 'none',
    subdomainPolicy: null,
    pct: null,
    testing: false,
    adkim: null,
    aspf: null,
    reportedAt: 0,
    reporter: 'example.com',
    ...fields,
  }
}

function readiness(
  fields: Partial<EnforcementReadiness> = {},
): EnforcementReadiness {
  return {
    days: 30,
    reportDays: 20,
    totalMessages: 10_000,
    passingMessages: 9_800,
    failingMessages: 200,
    failingByKind: { legitimate: 20, forwarded: 80, unknown: 100 },
    failingSourcesByKind: { legitimate: 2, forwarded: 1, unknown: 9 },
    legitimateFailureRate: 0.002,
    verdict: 'ready',
    topFailingSources: [],
    ...fields,
  }
}

const NO_LEGITIMATE_FAILURES = {
  failingByKind: { legitimate: 0, forwarded: 80, unknown: 120 },
}

const headline = (
  policyFields: Partial<PublishedDmarcPolicy>,
  readinessFields: Partial<EnforcementReadiness> = {},
) =>
  nextEnforcementStep(policy(policyFields), readiness(readinessFields))
    ?.headline

describe('nextEnforcementStep', () => {
  it('asks for a first report while no policy was quoted', () => {
    expect(nextEnforcementStep(null, readiness())?.detail).toContain('rua=')
    expect(headline({ policy: null })).toMatch(/first report/)
  })

  it('names the largest legitimate sender to fix, whatever the policy', () => {
    const source = {
      hostname: null,
      sender: null,
      passRate: 0.9,
      failingMessages: 70,
    }
    const step = nextEnforcementStep(
      policy({ policy: 'reject' }),
      readiness({
        verdict: 'fix-first',
        topFailingSources: [
          { ...source, sourceIp: '192.0.2.9', kind: 'unknown' },
          { ...source, sourceIp: '192.0.2.1', kind: 'legitimate' },
        ],
      }),
    )
    expect(step?.headline).toBe(
      'Fix 2 legitimate senders before tightening the policy',
    )
    expect(step?.detail).toContain('192.0.2.1, with 70')
  })

  it('waits while there is too little data', () => {
    expect(headline({}, { verdict: 'insufficient-data' })).toMatch(/Collect/)
  })

  it('starts at the first pct step while legitimate mail still fails', () => {
    const step = nextEnforcementStep(policy(), readiness())
    expect(step?.headline).toBe('Publish p=quarantine; pct=10')
    expect(step?.simulations.map((s) => s.pct)).toEqual([10, 25, 50, 100])
    expect(step?.simulations[0]).toMatchObject({
      affectedMessages: 20,
      legitimateMessagesAffected: 2,
    })
  })

  it('skips the gradual rollout when no legitimate mail fails', () => {
    expect(headline({}, NO_LEGITIMATE_FAILURES)).toBe(
      'Publish p=quarantine for all mail',
    )
  })

  it.each([
    ['quarantine', 25, 'Publish p=quarantine; pct=50'],
    ['quarantine', 50, 'Publish p=quarantine for all mail'],
    ['quarantine', 100, 'Publish p=reject; pct=10'],
    ['reject', 10, 'Publish p=reject; pct=25'],
  ])('moves p=%s pct=%i one step on', (value, pct, expected) => {
    expect(headline({ policy: value, pct })).toBe(expected)
  })

  it('asks to end test mode', () => {
    expect(headline({ policy: 'reject', testing: true })).toMatch(/t=y/)
    expect(headline({ policy: 'none', testing: true })).toMatch(/quarantine/)
  })

  it('has nothing left at p=reject unless subdomains are weaker', () => {
    expect(headline({ policy: 'reject' })).toBeUndefined()
    expect(
      headline({ policy: 'reject' }, { verdict: 'insufficient-data' }),
    ).toBeUndefined()
    expect(headline({ policy: 'reject', subdomainPolicy: 'none' })).toMatch(
      /subdomains/,
    )
  })

  it('shows the advice and the estimate under the guide', () => {
    render(
      <EnforcementStageTrack
        stages={[]}
        nextStep={nextEnforcementStep(policy(), readiness())}
      />,
    )
    expect(
      screen.getByRole('heading', { name: 'Publish p=quarantine; pct=10' }),
    ).toBeTruthy()
    expect(screen.getByText('2 legitimate')).toBeTruthy()
  })
})
