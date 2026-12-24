import {
  domains,
  forensicReports,
  getDb,
  rawReports,
  runMigrations,
} from '@/lib/db'
import { getAllowedDomainIds, getSession } from '@/services/auth'
import { ingestParsedReport, listMatchingReports } from '@/services/reports'
import { ingestTlsReport } from '@/services/tlsrpt'
import { parseDmarcXml } from '@/utils/dmarc'
import { parseTlsReportJson } from '@/utils/tlsrpt'
import type { NextRequest } from 'next/server'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

vi.mock('@/services/auth', () => ({
  getAllowedDomainIds: vi.fn(),
  getSession: vi.fn(),
}))

const failureReports =
  await import('../app/api/v1/domains/[domainId]/failure-reports/route')
const tlsReportsRoute =
  await import('../app/api/v1/domains/[domainId]/tls-reports/route')
const reportsExport = await import('../app/api/v1/reports/export/route')
const sources = await import('../app/api/v1/sources/route')

const ROUTES = { failureReports, tlsReports: tlsReportsRoute }

function fixture(...parts: string[]) {
  return readFileSync(path.join(__dirname, 'fixtures', ...parts))
}

function request(query = ''): NextRequest {
  return new Request(
    `https://vexa.example.com/api/v1/x${query}`,
  ) as unknown as NextRequest
}

function of(domainId: number | string) {
  return { params: Promise.resolve({ domainId: String(domainId) }) }
}

describe('export routes', () => {
  let domainId = 0

  beforeAll(async () => {
    setupTestDb()
    runMigrations()
    resetDmarcDb()
    for (const name of ['google.xml', 'yahoo.xml', 'microsoft.xml']) {
      await ingestParsedReport(parseDmarcXml(fixture('dmarc', name)))
    }
    const now = new Date()
    getDb()
      .insert(domains)
      .values({ name: 'example.com', createdAt: now, updatedAt: now })
      .onConflictDoNothing()
      .run()
    const rows = getDb().select().from(domains).all()
    domainId = rows.find((row) => row.name === 'example.com')?.id ?? 0
    ingestTlsReport(
      parseTlsReportJson(fixture('tlsrpt', 'sts-with-failures.json')),
    )
    getDb()
      .insert(forensicReports)
      .values({
        reportedDomain: 'example.com',
        feedbackType: 'auth-failure',
        sourceIp: '192.0.2.10',
        arrivalDate: 1_788_000_000,
        dmarcResult: 'fail',
        sourceMessageId: '<report@receiver.example>',
        ingestedAt: now,
      })
      .run()
  })

  beforeEach(() => {
    vi.mocked(getAllowedDomainIds).mockResolvedValue(null)
    vi.mocked(getSession).mockResolvedValue({
      userId: 1,
    } as unknown as Awaited<ReturnType<typeof getSession>>)
  })

  it('exports TLS reports with the reasons sessions failed', async () => {
    const res = await tlsReportsRoute.GET(request('?format=csv'), of(domainId))
    expect(res.headers.get('content-disposition')).toBe(
      'attachment; filename="example.com-tls-reports.csv"',
    )
    const [header, row, rest] = (await res.text()).split('\r\n')
    expect(header).toContain('policy_type,successful_sessions,failed_sessions')
    expect(row).toContain('2026-09-28T00:00:00.000Z')
    expect(row).toContain(
      'sts,120,4,certificate-expired mx1.example.com 3; starttls-not-supported mx1.example.com 1',
    )
    expect(rest).toBe('')
  })

  it('exports failure reports as JSON and CSV', async () => {
    const json = await failureReports.GET(request(), of(domainId))
    expect(await json.json()).toMatchObject({
      data: [{ sourceIp: '192.0.2.10', dmarcResult: 'fail' }],
    })
    const csv = await failureReports.GET(request('?format=csv'), of(domainId))
    expect(await csv.text()).toContain(',example.com,192.0.2.10,')
  })

  it.each(['failureReports', 'tlsReports'] as const)(
    'keeps %s to signed-in callers who may see the domain',
    async (name) => {
      const { GET } = ROUTES[name]
      expect((await GET(request(), of('abc'))).status).toBe(400)
      vi.mocked(getAllowedDomainIds).mockResolvedValue([domainId + 100])
      expect((await GET(request(), of(domainId))).status).toBe(404)
      vi.mocked(getSession).mockResolvedValue(null)
      expect((await GET(request(), of(domainId))).status).toBe(401)
    },
  )

  it('reads every batch of the reports list once', async () => {
    const stored = getDb().select().from(rawReports).all()
    expect(stored.length).toBeGreaterThan(2)
    for (const batchSize of [1, 2, stored.length, 1000]) {
      const reports = await listMatchingReports({}, batchSize)
      expect(reports.map((r) => r.id).toSorted((a, b) => a - b)).toEqual(
        stored.map((r) => r.id).toSorted((a, b) => a - b),
      )
    }
  })

  it('lets other requests run between two batches of reports', async () => {
    const otherRequest = vi.fn()
    setImmediate(otherRequest)
    const reports = await listMatchingReports({}, 1)
    expect(reports.length).toBeGreaterThan(1)
    expect(otherRequest).toHaveBeenCalled()
  })
  it('filters the reports export and keeps it to visible domains', async () => {
    const [first] = getDb().select().from(rawReports).all()
    const orgName = first?.orgName ?? ''
    const byOrg = await reportsExport.GET(
      request(`?format=csv&org=${encodeURIComponent(orgName)}`),
    )
    const lines = (await byOrg.text()).trimEnd().split('\r\n')
    expect(lines).toHaveLength(2)
    expect(lines[1]).toContain(first?.reportId)

    vi.mocked(getAllowedDomainIds).mockResolvedValue([])
    const none = await reportsExport.GET(request())
    expect(await none.json()).toEqual({ data: [] })
  })

  it('exports the sources of one cause', async () => {
    const all = await sources.GET(request('?from=2000-01-01'))
    const { data } = (await all.json()) as { data: { cause: string }[] }
    const cause = data[0]?.cause ?? ''
    const res = await sources.GET(
      request(`?from=2000-01-01&format=csv&cause=${cause}`),
    )
    const lines = (await res.text()).trimEnd().split('\r\n')
    expect(lines[0]).toContain('source_ip,hostname,country,sender')
    expect(lines).toHaveLength(
      1 + data.filter((row) => row.cause === cause).length,
    )
  })
})
