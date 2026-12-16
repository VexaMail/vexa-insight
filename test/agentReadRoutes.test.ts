import type { NextRequest } from 'next/server'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const getDomainSummary = vi.hoisted(() => vi.fn())
const getIpSources = vi.hoisted(() => vi.fn())
const getEnforcementReadiness = vi.hoisted(() => vi.fn())
const getIngestHealth = vi.hoisted(() => vi.fn())
const getPollStatusFromDb = vi.hoisted(() => vi.fn())

vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/reports', () => ({ getDomainSummary, getIpSources }))
vi.mock('@/services/enforcement', () => ({ getEnforcementReadiness }))
vi.mock('@/services/ingest', () => ({ getIngestHealth }))
vi.mock('@/services/job', () => ({ getPollStatusFromDb }))

const enforcement =
  await import('../app/api/v1/domains/[domainId]/enforcement/route')
const sources = await import('../app/api/v1/sources/route')
const ingestHealth = await import('../app/api/v1/ingest/health/route')
const { buildOpenApiDocument } =
  await import('../src/services/api/buildOpenApiDocument')

function request(path: string): NextRequest {
  return new Request(
    `https://vexa.example.com${path}`,
  ) as unknown as NextRequest
}

describe('agent read routes', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('answers 400 for a malformed domain id', async () => {
    const res = await enforcement.GET(request('/x'), {
      params: Promise.resolve({ domainId: 'abc' }),
    })
    expect(res.status).toBe(400)
  })

  it('answers 404 for a domain outside the allow-list', async () => {
    getDomainSummary.mockResolvedValue(null)
    const res = await enforcement.GET(request('/x'), {
      params: Promise.resolve({ domainId: '7' }),
    })
    expect(res.status).toBe(404)
    expect(getEnforcementReadiness).not.toHaveBeenCalled()
  })

  it('returns the enforcement simulation of an allowed domain', async () => {
    getDomainSummary.mockResolvedValue({ totalMessages: 1 })
    getEnforcementReadiness.mockResolvedValue({ verdict: 'ready' })
    const res = await enforcement.GET(request('/x'), {
      params: Promise.resolve({ domainId: '7' }),
    })
    expect(getEnforcementReadiness).toHaveBeenCalledWith(7)
    expect(await res.json()).toEqual({ data: { verdict: 'ready' } })
  })

  it('passes the days window to the sources query', async () => {
    getIpSources.mockResolvedValue([{ ip: '192.0.2.1', cause: 'failing' }])
    const res = await sources.GET(request('/api/v1/sources?days=7'))
    const range = getIpSources.mock.calls[0]?.[0] as { fromTs?: number }
    const sevenDaysAgo = Math.floor(Date.now() / 1000) - 7 * 86_400
    expect(Math.abs((range.fromTs ?? 0) - sevenDaysAgo)).toBeLessThan(86_400)
    expect(await res.json()).toEqual({
      data: [{ ip: '192.0.2.1', cause: 'failing' }],
    })
  })

  it('reads ingest health with the live running flag', async () => {
    getPollStatusFromDb.mockResolvedValue({ isRunning: true })
    getIngestHealth.mockResolvedValue({ scheduler: 'ok' })
    const res = await ingestHealth.GET(request('/api/v1/ingest/health'))
    expect(getIngestHealth).toHaveBeenCalledWith(true)
    expect(await res.json()).toEqual({ data: { scheduler: 'ok' } })
  })

  it('documents every agent read route in the OpenAPI document', () => {
    const paths = Object.keys(
      buildOpenApiDocument()['paths'] as Record<string, unknown>,
    )
    expect(paths).toEqual(
      expect.arrayContaining([
        '/api/v1/domains',
        '/api/v1/domains/summary',
        '/api/v1/domains/{domainId}/enforcement',
        '/api/v1/sources',
        '/api/v1/ingest/health',
      ]),
    )
  })
})
