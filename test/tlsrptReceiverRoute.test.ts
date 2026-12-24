import {
  getDb,
  runMigrations,
  tlsReportFailures,
  tlsReportPolicies,
  tlsReports,
} from '@/lib/db'
import { getOrCreateDomainId } from '@/services/reports'
import {
  MAX_TLS_REPORT_ROWS,
  MAX_TLS_REPORT_SIZE,
  parseTlsReportJson,
} from '@/utils/tlsrpt'
import type { NextRequest } from 'next/server'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { POST } from '../app/api/v1/tlsrpt/route'
import { TLSRPT_RATE_LIMIT } from '../app/api/v1/tlsrpt/tlsrptRateLimit'
import { resetDmarcDb } from './setup/resetDmarcDb'
import { setupTestDb } from './setup/setupTestDb'

const REPORT = readFileSync(
  path.join(__dirname, 'fixtures', 'tlsrpt', 'sts-with-failures.json'),
)

const MONITORED = 'example.com'
const TLSRPT_JSON = 'application/tlsrpt+json'

async function post(
  body: Buffer,
  contentType: string,
  client = '192.0.2.50',
  apiKey?: string,
): Promise<Response> {
  const request = new Request('https://vexa.example.com/api/v1/tlsrpt', {
    method: 'POST',
    headers: {
      'content-type': contentType,
      'x-forwarded-for': client,
      ...(apiKey ? { 'x-api-key': apiKey } : {}),
    },
    body: new Uint8Array(body),
  }) as unknown as NextRequest
  return POST(request)
}

describe('POST /api/v1/tlsrpt', () => {
  beforeAll(() => {
    setupTestDb()
    runMigrations()
  })

  beforeEach(() => {
    const db = getDb()
    db.delete(tlsReportFailures).run()
    db.delete(tlsReportPolicies).run()
    db.delete(tlsReports).run()
    resetDmarcDb()
  })

  it('refuses a body that is not a TLS-RPT media type', async () => {
    const res = await post(REPORT, 'application/json')
    expect(res.status).toBe(415)
  })

  it('refuses a report about a domain nobody monitors here', async () => {
    const res = await post(REPORT, TLSRPT_JSON)
    expect(res.status).toBe(403)
    expect(getDb().select().from(tlsReports).all()).toHaveLength(0)
  })

  it('stores a gzipped report once and accepts the retry', async () => {
    await getOrCreateDomainId(getDb(), MONITORED)
    const gz = gzipSync(REPORT)
    expect((await post(gz, 'application/tlsrpt+gzip')).status).toBe(201)
    expect((await post(gz, 'application/tlsrpt+gzip')).status).toBe(200)
    expect(getDb().select().from(tlsReports).all()).toHaveLength(1)
  })

  it('keeps only the policies of monitored domains', async () => {
    await getOrCreateDomainId(getDb(), MONITORED)
    expect((await post(REPORT, TLSRPT_JSON)).status).toBe(201)
    const policies = getDb().select().from(tlsReportPolicies).all()
    expect(policies.map((p) => p.policyDomain)).toEqual([MONITORED])
    const raw = getDb().select().from(tlsReports).get()?.rawJson ?? ''
    expect(raw).not.toContain('sub.example.com')
    expect(parseTlsReportJson(Buffer.from(raw)).policies).toMatchObject([
      { policyDomain: MONITORED, successfulSessionCount: 120 },
    ])
  })

  it('refuses a small body that inflates past the size limit', async () => {
    const gz = gzipSync(
      Buffer.concat([REPORT, Buffer.alloc(MAX_TLS_REPORT_SIZE, ' ')]),
    )
    expect((await post(gz, 'application/tlsrpt+gzip')).status).toBe(400)
  })

  it('stops reading a chunked body at the size limit', async () => {
    let sent = 0
    let cancelled = false
    const chunk = new Uint8Array(64 * 1024)
    const body = new ReadableStream<Uint8Array>({
      pull(controller) {
        sent += chunk.length
        controller.enqueue(chunk)
        if (sent > MAX_TLS_REPORT_SIZE * 4) controller.close()
      },
      cancel() {
        cancelled = true
      },
    })
    const request = new Request('https://vexa.example.com/api/v1/tlsrpt', {
      method: 'POST',
      headers: { 'content-type': TLSRPT_JSON },
      body,
      duplex: 'half',
    } as RequestInit) as unknown as NextRequest
    expect((await POST(request)).status).toBe(413)
    expect(cancelled).toBe(true)
    expect(sent).toBeLessThan(MAX_TLS_REPORT_SIZE * 2)
  })

  it('refuses a report with too many failure details', async () => {
    const report = JSON.parse(REPORT.toString()) as {
      policies: Record<string, unknown>[]
    }
    report.policies = report.policies.map((policy) => ({
      ...policy,
      'failure-details': Array.from(
        { length: MAX_TLS_REPORT_ROWS },
        () => ({}),
      ),
    }))
    const body = Buffer.from(JSON.stringify(report))
    expect((await post(body, TLSRPT_JSON)).status).toBe(400)
  })

  it('counts one client once however many API keys it claims', async () => {
    const client = '192.0.2.99'
    const statuses: number[] = []
    for (let i = 0; i <= TLSRPT_RATE_LIMIT.limit; i += 1) {
      const res = await post(REPORT, 'text/plain', client, `key-${String(i)}`)
      statuses.push(res.status)
    }
    expect(statuses.at(-2)).toBe(415)
    expect(statuses.at(-1)).toBe(429)
  })

  it('answers 400 to a body that does not parse', async () => {
    const res = await post(Buffer.from('{"nope":1}'), TLSRPT_JSON)
    expect(res.status).toBe(400)
  })
})
