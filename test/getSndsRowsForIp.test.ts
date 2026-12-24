import { getDb, runMigrations, sndsIpData } from '@/lib/db'
import type { SndsLatestIpRow } from '@/types/snds'
import { renderToStaticMarkup } from 'react-dom/server'
import { beforeAll, describe, expect, it, vi } from 'vitest'
import { setupTestDb } from './setup/setupTestDb'

const getAllowedDomainIds = vi.hoisted(() => vi.fn())
vi.mock('@/services/auth', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getAllowedDomainIds,
}))
// The page around the SNDS card, reduced to what the card needs.
vi.mock('@/services/reports', () => ({
  getIpDetailPageData: async () => Promise.resolve({ data: {}, reports: [] }),
}))
vi.mock('@/services/dashboard', () => ({
  getIssueActionAccess: async () => Promise.resolve({ canWrite: false }),
}))
vi.mock('@/services/ip-detail', () => ({
  getIpDetailExtras: async () => Promise.resolve({}),
}))
vi.mock('@/utils/ips', () => ({
  buildIpDetailContext: () => ({}),
  parseIpDetailTab: () => 'overview',
  parseIpEventFilter: () => 'all',
}))
vi.mock('@/components/shell', () => ({
  PageContainer: ({ children }: { children: React.ReactElement[] }) => children,
}))
vi.mock('@/components/ips', () => ({
  IpDateRangeAction: () => null,
  IpDetailView: () => null,
  SndsReputationCard: ({ rows }: { rows: SndsLatestIpRow[] }) =>
    JSON.stringify(rows.map((row) => row.messageRecipients)),
}))

const { default: IpDetailPage } = await import('../app/(app)/ips/[...ip]/page')

const IP = '192.0.2.1'

const renderPage = async (): Promise<string> =>
  renderToStaticMarkup(
    await IpDetailPage({
      params: Promise.resolve({ ip: [IP] }),
      searchParams: Promise.resolve({}),
    }),
  )

describe('SNDS data of one sending source', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
    const row = { raw: '{}', fetchedAt: new Date('2026-10-02T08:00:00Z') }
    getDb()
      .insert(sndsIpData)
      .values([
        { ...row, ip: IP, reportDate: '2026-09-30', messageRecipients: 5 },
        { ...row, ip: IP, reportDate: '2026-10-01', messageRecipients: 9003 },
        {
          ...row,
          ip: '192.0.2.2',
          reportDate: '2026-10-02',
          messageRecipients: 7,
        },
      ])
      .run()
  })

  it('shows the newest day to an unrestricted user', async () => {
    getAllowedDomainIds.mockResolvedValue(null)
    expect(await renderPage()).toBe('[9003]')
  })

  it('shows none to a user restricted to some domains', async () => {
    getAllowedDomainIds.mockResolvedValue([1])
    expect(await renderPage()).toBe('')
  })
})
