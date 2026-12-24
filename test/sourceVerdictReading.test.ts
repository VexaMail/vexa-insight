import { getDb, runMigrations, sourceReviews } from '@/lib/db'
import { setSourceReview } from '@/services/source-reviews'
import type { EnforcementSourceInput } from '@/types/enforcement'
import { sourceClassLabel } from '@/utils/domains'
import { beforeAll, describe, expect, it } from 'vitest'
import { attachSourceReviews } from '../src/services/dashboard/attachSourceReviews'
import { classifyFailingTraffic } from '../src/utils/enforcement/classifyFailingTraffic'
import { setupTestDb } from './setup/setupTestDb'

const SENDGRID = {
  name: 'SendGrid',
  category: 'email-service' as const,
  matchedOn: 'dkim' as const,
}

const input: EnforcementSourceInput = {
  sourceIp: '192.0.2.10',
  hostname: null,
  sender: SENDGRID,
  verdict: null,
  messages: 100,
  passingMessages: 0,
}

describe('classifyFailingTraffic with a verdict', () => {
  it.each([
    ['legitimate', 'legitimate'],
    ['forwarder', 'forwarded'],
    ['unauthorized', 'unknown'],
  ] as const)('reads %s as %s whatever the reports say', (verdict, kind) => {
    for (const sender of [SENDGRID, null]) {
      expect(classifyFailingTraffic({ ...input, sender, verdict })).toBe(kind)
    }
  })
})

describe('sourceClassLabel', () => {
  it('names the service unless the source was marked unauthorized', () => {
    const row = { sender: SENDGRID, verdict: null, kind: 'unknown' } as const
    expect(sourceClassLabel(row)).toBe('SendGrid')
    expect(sourceClassLabel({ ...row, verdict: 'legitimate' })).toBe('SendGrid')
    expect(sourceClassLabel({ ...row, verdict: 'unauthorized' })).toBe(
      'Unauthorized',
    )
    expect(sourceClassLabel({ verdict: 'forwarder', kind: 'forwarded' })).toBe(
      'Forwarder / list',
    )
  })
})

describe('attachSourceReviews', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
    getDb().delete(sourceReviews).run()
  })

  it('joins the review of the same source and domain only', async () => {
    await setSourceReview(
      {
        ip: '192.0.2.10',
        domainName: 'example.com',
        verdict: 'forwarder',
        actor: null,
      },
      5_000_000,
    )
    const totals = {
      ip: '192.0.2.10',
      countryCode: null,
      domainName: 'Example.com',
      currentTotal: 10,
      currentFailed: 10,
      previousFailed: 0,
      firstFailedAt: 1,
      lastFailedAt: 2,
    }
    const rows = await attachSourceReviews([
      totals,
      { ...totals, domainName: 'example.net' },
    ])
    expect(rows).toEqual([
      { ...totals, verdict: 'forwarder', reviewedAt: 5000 },
      {
        ...totals,
        domainName: 'example.net',
        verdict: null,
        reviewedAt: null,
      },
    ])
  })
})
