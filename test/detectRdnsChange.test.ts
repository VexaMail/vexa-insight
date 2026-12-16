import { describeRdnsChange, detectRdnsChange } from '@/utils/ips'
import { describe, expect, it } from 'vitest'

describe('detectRdnsChange', () => {
  const confirmed = {
    hostname: 'mail.example.com',
    fcrdnsStatus: 'confirmed',
  } as const

  it('records nothing without an earlier completed check', () => {
    expect(detectRdnsChange(null, confirmed)).toBeNull()
  })

  it('records nothing when the check repeats its answer', () => {
    expect(detectRdnsChange(confirmed, { ...confirmed })).toBeNull()
  })

  it('records a lost forward confirmation and a renamed PTR', () => {
    const change = detectRdnsChange(confirmed, {
      hostname: 'host.example.net',
      fcrdnsStatus: 'mismatch',
    })
    expect(change).toEqual({
      previousHostname: 'mail.example.com',
      hostname: 'host.example.net',
      previousFcrdnsStatus: 'confirmed',
      fcrdnsStatus: 'mismatch',
    })
    if (!change) throw new Error('expected a change')
    expect(describeRdnsChange({ ...change, observedAt: 0 })).toEqual([
      'PTR changed from mail.example.com to host.example.net',
      'Forward confirmation changed from confirmed to not confirmed',
    ])
  })

  it('describes a removed PTR record', () => {
    expect(
      describeRdnsChange({
        previousHostname: 'mail.example.com',
        hostname: null,
        previousFcrdnsStatus: 'confirmed',
        fcrdnsStatus: 'no_ptr',
        observedAt: 0,
      }),
    ).toEqual([
      'PTR changed from mail.example.com to none',
      'Forward confirmation changed from confirmed to no PTR record',
    ])
  })
})
