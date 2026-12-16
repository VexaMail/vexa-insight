import type { DeliveryCheckPair } from '@/types/delivery-check'
import {
  buildDeliveryCheckMessageId,
  isDeliveryCheckPairRunnable,
  parseDeliveryCheckRunId,
} from '@/utils/delivery-check'
import { describe, expect, it } from 'vitest'

const RUN_ID = '3f2b8c1e-9a4d-4e6f-8b2a-1c0d9e8f7a6b'

describe('delivery-check Message-ID', () => {
  it('round-trips the run ID', () => {
    const messageId = buildDeliveryCheckMessageId(RUN_ID, 'Mail.Example.com')
    expect(messageId).toBe(`<vexa-delivery-check.${RUN_ID}@mail.example.com>`)
    expect(parseDeliveryCheckRunId(` ${messageId} `)).toBe(RUN_ID)
  })

  it.each([
    'example.com\r\nBcc: victim@example.org',
    'example.com>',
    'exa mple.com',
    'localhost',
    '',
  ])('refuses sender domain %j', (domain) => {
    expect(() => buildDeliveryCheckMessageId(RUN_ID, domain)).toThrow()
  })

  it('refuses a run ID that is not a lowercase UUID', () => {
    expect(() =>
      buildDeliveryCheckMessageId(RUN_ID.toUpperCase(), 'example.com'),
    ).toThrow()
  })

  it.each([
    `<${RUN_ID}@example.com>`,
    `<vexa-delivery-check.${RUN_ID}x@example.com>`,
    `<vexa-delivery-check.${RUN_ID}@example.com>extra`,
    `<vexa-delivery-check.${RUN_ID}@a@example.com>`,
    `vexa-delivery-check.${RUN_ID}@example.com`,
  ])('ignores %s', (messageId) => {
    expect(parseDeliveryCheckRunId(messageId)).toBeNull()
  })
})

describe('isDeliveryCheckPairRunnable', () => {
  const PAIR: DeliveryCheckPair = {
    id: 1,
    senderAddress: 'check@example.com',
    receivingMailbox: 'seed@example.net',
    ownerApprovedAt: '2026-11-11T00:00:00.000Z',
    enabled: true,
  }

  it('runs an enabled, approved pair', () => {
    expect(isDeliveryCheckPairRunnable(PAIR)).toBe(true)
  })

  it.each([
    { enabled: false },
    { ownerApprovedAt: null },
    { senderAddress: 'no-at-sign' },
    { receivingMailbox: 'seed@' },
    { receivingMailbox: '@example.net' },
    { senderAddress: 'check@example.com\r\n' },
  ])('fails closed for %j', (override) => {
    expect(isDeliveryCheckPairRunnable({ ...PAIR, ...override })).toBe(false)
  })
})
