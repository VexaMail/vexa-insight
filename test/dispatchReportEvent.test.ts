import { beforeEach, describe, expect, it, vi } from 'vitest'

const fireAndForgetDispatch = vi.hoisted(() => vi.fn())
vi.mock('../src/services/notifications/fireAndForgetDispatch', () => ({
  fireAndForgetDispatch,
}))

const { REPORT_EVENT_LIMIT, MAX_WEBHOOK_LIST_ITEMS } =
  await import('../src/constants/notifications')
const { notifyTlsFailures } =
  await import('../src/services/tlsrpt/notifyTlsFailures')

function report(policyDomain: string): Parameters<typeof notifyTlsFailures>[0] {
  return {
    reportId: 'r',
    orgName: 'o',
    beginDate: 0,
    endDate: 1,
    policies: [
      {
        policyType: 'sts',
        policyDomain,
        successfulSessionCount: 0,
        failedSessionCount: 60,
        failureDetails: Array.from({ length: 60 }, () => ({
          resultType: 'starttls-not-supported',
          failedSessionCount: 1,
        })),
      },
    ],
  } as unknown as Parameters<typeof notifyTlsFailures>[0]
}

describe('webhooks caused by reports', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('caps the list and says how long it was', () => {
    notifyTlsFailures(report('list.example.com'))

    const data = fireAndForgetDispatch.mock.calls[0]?.[1] as {
      domain: string
      failures: unknown[]
      failureCount: number
    }
    expect(data.domain).toBe('list.example.com')
    expect(data.failures).toHaveLength(MAX_WEBHOOK_LIST_ITEMS)
    expect(data.failureCount).toBe(60)
  })

  it('limits each domain on its own', () => {
    for (let i = 0; i < REPORT_EVENT_LIMIT + 5; i++) {
      notifyTlsFailures(report('busy.example.com'))
    }
    expect(fireAndForgetDispatch).toHaveBeenCalledTimes(REPORT_EVENT_LIMIT)

    notifyTlsFailures(report('quiet.example.com'))
    expect(fireAndForgetDispatch).toHaveBeenCalledTimes(REPORT_EVENT_LIMIT + 1)
  })
})
