import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const generate = vi.hoisted(() => vi.fn())
const getDomainSummary = vi.hoisted(() => vi.fn())
vi.mock('@/services/ai', () => ({ generateDiagnosticsInsights: generate }))
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
  getCallerRateLimitKey: async () => Promise.resolve('user:u1'),
}))
vi.mock('@/services/auth', () => ({ requirePermission: () => null }))
vi.mock('@/services/reports', () => ({ getDomainSummary }))

const { POST } = await import('../app/api/v1/ai/diagnostics-insights/route')

const ask = async (
  body = JSON.stringify({ domainId: 7, domainName: 'other.example' }),
): Promise<Response> =>
  POST(
    new Request('https://vexa.example.com/api/v1/ai/diagnostics-insights', {
      method: 'POST',
      body,
    }) as unknown as NextRequest,
  )

describe('POST /api/v1/ai/diagnostics-insights', () => {
  beforeEach(() => {
    generate.mockReset()
    generate.mockResolvedValue({})
  })

  it('answers 404 for a domain the caller may not see', async () => {
    getDomainSummary.mockResolvedValue(null)
    expect((await ask()).status).toBe(404)
    expect(generate).not.toHaveBeenCalled()
  })

  it('analyses the stored name of the domain, not the one sent', async () => {
    getDomainSummary.mockResolvedValue({ domainName: 'example.com' })
    expect((await ask()).status).toBe(200)
    expect(generate).toHaveBeenCalledWith(
      expect.objectContaining({ domainId: 7, domainName: 'example.com' }),
    )
  })

  it.each([
    '{',
    JSON.stringify({ domainId: 7, domainName: 'a', startDate: 'soon' }),
  ])('answers 400 to %s', async (body) => {
    expect((await ask(body)).status).toBe(400)
    expect(generate).not.toHaveBeenCalled()
  })
})
