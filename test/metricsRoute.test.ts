import { runMigrations } from '@/lib/db'
import type { NextRequest } from 'next/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const getAllowedDomainIds = vi.hoisted(() => vi.fn())
vi.mock('@/services/api', () => ({
  withApiAuth: (handler: unknown) => handler,
}))
vi.mock('@/services/auth', () => ({ getAllowedDomainIds }))

const { GET } = await import('../app/api/v1/metrics/route')

const call = async () =>
  GET(
    new Request(
      'https://vexa.example.com/api/v1/metrics',
    ) as unknown as NextRequest,
  )

describe('GET /api/v1/metrics', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  it('serves the totals to an unrestricted caller', async () => {
    getAllowedDomainIds.mockResolvedValue(null)
    const res = await call()
    expect(res.status).toBe(200)
    expect(await res.text()).toContain('vexa_domains_total 0')
  })

  it('refuses a caller restricted to some domains', async () => {
    getAllowedDomainIds.mockResolvedValue([1])
    const res = await call()
    expect(res.status).toBe(403)
    expect(await res.text()).not.toContain('vexa_')
  })
})
