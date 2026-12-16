import { defaultDeliveryCheckTimeouts as T } from '@/constants/delivery-check'
import type { DeliveryCheckObservation } from '@/types/delivery-check'
import {
  classifyDeliveryCheck,
  classifySmtpReplyCode,
} from '@/utils/delivery-check'
import { describe, expect, it } from 'vitest'

const START = 1_000_000
const EMPTY: DeliveryCheckObservation = {
  startedAt: START,
  connectedAt: null,
  connectionFailed: false,
  smtpReplyCode: null,
  smtpRepliedAt: null,
  arrivedAt: null,
  arrivalFolderRole: null,
}
const ACCEPTED: DeliveryCheckObservation = {
  ...EMPTY,
  connectedAt: START + 100,
  smtpReplyCode: 250,
  smtpRepliedAt: START + 500,
}

describe('classifyDeliveryCheck', () => {
  it('keeps waiting for a connection inside its budget, then times out', () => {
    expect(classifyDeliveryCheck(EMPTY, T, START + 1).connection).toBe(
      'pending',
    )
    const late = classifyDeliveryCheck(EMPTY, T, START + T.connectionMs)
    expect(late.connection).toBe('timedOut')
    expect(late.smtpAcceptance).toBe('notReached')
  })

  it('reports a refused connection as failed', () => {
    const result = classifyDeliveryCheck(
      { ...EMPTY, connectionFailed: true },
      T,
      START + 1,
    )
    expect(result).toMatchObject({
      connection: 'failed',
      arrival: 'notReached',
    })
  })

  it('counts the SMTP budget from the connection', () => {
    const connected = { ...EMPTY, connectedAt: START + 10_000 }
    expect(
      classifyDeliveryCheck(connected, T, START + T.smtpAcceptanceMs)
        .smtpAcceptance,
    ).toBe('pending')
    expect(
      classifyDeliveryCheck(connected, T, START + 10_000 + T.smtpAcceptanceMs)
        .smtpAcceptance,
    ).toBe('timedOut')
  })

  it('stops at a deferred or rejected reply', () => {
    const deferred = { ...ACCEPTED, smtpReplyCode: 451 }
    expect(classifyDeliveryCheck(deferred, T, START + 1e9)).toMatchObject({
      smtpAcceptance: 'deferred',
      arrival: 'notReached',
    })
    expect(
      classifyDeliveryCheck({ ...ACCEPTED, smtpReplyCode: 550 }, T, START)
        .smtpAcceptance,
    ).toBe('failed')
  })

  it('times out arrival from the moment of acceptance', () => {
    const acceptedAt = ACCEPTED.smtpRepliedAt ?? 0
    expect(
      classifyDeliveryCheck(ACCEPTED, T, acceptedAt + T.arrivalMs - 1).arrival,
    ).toBe('pending')
    expect(
      classifyDeliveryCheck(ACCEPTED, T, acceptedAt + T.arrivalMs).arrival,
    ).toBe('timedOut')
  })

  it('reports placement and latency once the message arrives', () => {
    const arrived = { ...ACCEPTED, arrivedAt: START + 4_500 }
    expect(
      classifyDeliveryCheck(
        { ...arrived, arrivalFolderRole: 'junk' },
        T,
        START,
      ),
    ).toEqual({
      connection: 'passed',
      smtpAcceptance: 'passed',
      arrival: 'passed',
      placement: 'spam',
      latencyMs: 4_000,
    })
    expect(
      classifyDeliveryCheck(
        { ...arrived, arrivalFolderRole: 'inbox' },
        T,
        START,
      ).placement,
    ).toBe('inbox')
    expect(
      classifyDeliveryCheck(
        { ...arrived, arrivalFolderRole: 'other' },
        T,
        START,
      ).placement,
    ).toBe('otherFolder')
  })

  it('never assumes inbox when the folder is unknown', () => {
    const arrived = { ...ACCEPTED, arrivedAt: START + 4_500 }
    expect(classifyDeliveryCheck(arrived, T, START).placement).toBe(
      'unobservable',
    )
  })

  it('clamps clock skew to zero latency', () => {
    const skewed = { ...ACCEPTED, arrivedAt: START }
    expect(classifyDeliveryCheck(skewed, T, START).latencyMs).toBe(0)
  })
})

describe('classifySmtpReplyCode', () => {
  it.each([
    [250, 'passed'],
    [421, 'deferred'],
    [554, 'failed'],
    [199, 'failed'],
  ] as const)('%i is %s', (code, state) => {
    expect(classifySmtpReplyCode(code)).toBe(state)
  })
})
