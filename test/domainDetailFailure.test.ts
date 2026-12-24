import { expect, it, vi } from 'vitest'
import { getDomainDetail } from '../app/(app)/domains/[domain]/getDomainDetail'

vi.mock('@/services/domains', () => ({
  getDailyVolume: vi.fn(async () =>
    Promise.reject(new Error('disk I/O error')),
  ),
  getComplianceTrend: vi.fn(),
  getPublishedPolicies: vi.fn(),
}))
vi.mock('@/services/enforcement', () => ({ getEnforcementReadiness: vi.fn() }))
vi.mock('@/services/reports', () => ({ getDomainSummary: vi.fn() }))
vi.mock('../app/(app)/domains/[domain]/loadLastReportDay', () => ({
  loadLastReportDay: vi.fn(async () => Promise.resolve(null)),
}))
vi.mock('../app/(app)/domains/[domain]/loadSourceRows', () => ({
  loadSourceRows: vi.fn(async () => Promise.resolve([])),
}))

it('reports a failed query instead of a missing domain', async () => {
  await expect(getDomainDetail(1, 'example.com', undefined)).rejects.toThrow(
    'disk I/O error',
  )
})
