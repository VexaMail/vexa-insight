import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getIpDetail = vi.hoisted(() => vi.fn())
const resolveAndPersist = vi.hoisted(() => vi.fn())

vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth', () => ({
  requirePermission: async () => Promise.resolve(null),
}))
vi.mock('@/services/config', () => ({
  getConfig: () => ({ ipHostnameManualRefreshEnabled: true }),
}))
vi.mock('@/services/reports', () => ({ getIpDetail }))
vi.mock('@/services/ip-hostname', () => ({ resolveAndPersist }))

const { POST } = await import('../app/api/v1/ips/[ip]/hostname/refresh/route')

const call = async () =>
  POST(new Request('https://vexa.example.com/') as unknown as NextRequest, {
    params: Promise.resolve({ ip: '192.0.2.1' }),
  })

describe('POST /api/v1/ips/{ip}/hostname/refresh', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('answers 404 without a lookup for an IP the caller may not see', async () => {
    getIpDetail.mockResolvedValue(null)
    expect((await call()).status).toBe(404)
    expect(resolveAndPersist).not.toHaveBeenCalled()
  })

  it('does not return the internal error text', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    getIpDetail.mockResolvedValue({})
    resolveAndPersist.mockRejectedValue(new Error('SQLITE_BUSY at /data/x.db'))
    const res = await call()
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ error: 'Failed to refresh hostname' })
  })
})
