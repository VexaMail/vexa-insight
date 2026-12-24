import {
  extractTlsJsonFromBuffer,
  parseTlsReportFileToResult,
  parseTlsReportJson,
} from '@/utils/tlsrpt'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'

const FIXTURE = readFileSync(
  path.join(__dirname, 'fixtures', 'tlsrpt', 'sts-with-failures.json'),
)

describe('parseTlsReportJson', () => {
  it('reads the report header and date range as Unix seconds', () => {
    const report = parseTlsReportJson(FIXTURE)
    expect(report.reportId).toBe('2026-09-28T00:00:00Z_example.com')
    expect(report.orgName).toBe('Receiver Example Inc.')
    expect(report.contactInfo).toBe('tls-reports@receiver.example')
    expect(report.beginDate).toBe(Date.UTC(2026, 8, 28) / 1000)
    expect(report.endDate).toBe(Date.UTC(2026, 8, 28, 23, 59, 59) / 1000)
  })

  it('normalises the policy domain and reads counts and failure details', () => {
    const [sts, none] = parseTlsReportJson(FIXTURE).policies
    expect(sts).toMatchObject({
      policyType: 'sts',
      policyDomain: 'example.com',
      mxHosts: ['mx1.example.com'],
      successfulSessionCount: 120,
      failedSessionCount: 4,
    })
    expect(sts?.failureDetails).toEqual([
      {
        resultType: 'certificate-expired',
        sendingMtaIp: '192.0.2.10',
        receivingMxHostname: 'mx1.example.com',
        receivingIp: '198.51.100.25',
        failedSessionCount: 3,
        failureReasonCode: null,
      },
      {
        resultType: 'starttls-not-supported',
        sendingMtaIp: '192.0.2.11',
        receivingMxHostname: 'mx1.example.com',
        receivingIp: null,
        failedSessionCount: 1,
        failureReasonCode: '421-4.7.0',
      },
    ])
    expect(none).toMatchObject({
      policyType: 'no-policy-found',
      policyDomain: 'sub.example.com',
      mxHosts: ['mx2.example.com'],
      failureDetails: [],
    })
  })

  it('rejects a report without report-id', () => {
    const json = JSON.parse(FIXTURE.toString('utf-8')) as Record<
      string,
      unknown
    >
    delete json['report-id']
    expect(() => parseTlsReportJson(Buffer.from(JSON.stringify(json)))).toThrow(
      /report-id/,
    )
  })

  it('rejects an unparseable date range', () => {
    const json = JSON.parse(FIXTURE.toString('utf-8')) as Record<
      string,
      unknown
    >
    json['date-range'] = { 'start-datetime': 'yesterday' }
    expect(() => parseTlsReportJson(Buffer.from(JSON.stringify(json)))).toThrow(
      /start-datetime/,
    )
  })
})

describe('the date range of a TLS report', () => {
  const withRange = (start: string, end: string): Buffer => {
    const json = JSON.parse(FIXTURE.toString('utf-8')) as Record<
      string,
      unknown
    >
    json['date-range'] = { 'start-datetime': start, 'end-datetime': end }
    return Buffer.from(JSON.stringify(json))
  }

  it.each([
    ['in the far future', '2999-01-01T00:00:00Z', '2999-01-01T23:59:59Z'],
    ['ending in the future', '2026-09-28T00:00:00Z', '2999-01-01T00:00:00Z'],
    ['ending before it starts', '2026-09-28T00:00:00Z', '2026-09-27T00:00:00Z'],
    ['longer than any report', '2020-01-01T00:00:00Z', '2026-09-28T00:00:00Z'],
  ])('is refused when it is %s', (_case, start, end) => {
    expect(() => parseTlsReportJson(withRange(start, end))).toThrow(
      /date range/,
    )
  })

  it('may end a little ahead of this clock', () => {
    const now = Date.now()
    const iso = (ms: number): string => new Date(ms).toISOString()
    const json = withRange(iso(now - 86_400_000), iso(now + 3_600_000))
    expect(parseTlsReportJson(json).policies).toHaveLength(2)
  })
})

describe('session count limits', () => {
  const withCounts = (successful: unknown, failed: unknown) =>
    Buffer.from(
      FIXTURE.toString('utf-8')
        .replace(
          /("total-successful-session-count":\s*)\d+/,
          `$1${JSON.stringify(successful)}`,
        )
        .replace(
          /("failed-session-count":\s*)\d+/,
          `$1${JSON.stringify(failed)}`,
        ),
    )

  it.each([
    ['a count over the limit', 1_000_000_001, 1],
    ['an unsafe count', '9e18', 1],
    ['a failure detail over the limit', 1, 9e18],
    ['counts that add up over the limit', 600_000_000, 600_000_000],
  ])('refuses %s', (_name, successful, failed) => {
    const json = withCounts(successful, failed)
    expect(() => parseTlsReportJson(json)).toThrow(/session count/)
    expect(parseTlsReportFileToResult(json)).toBeNull()
  })

  it('still reads a count that is not a number as 0', () => {
    const report = parseTlsReportJson(withCounts('many', null))
    expect(report.policies[0]?.successfulSessionCount).toBe(0)
  })
})

describe('parseTlsReportFileToResult', () => {
  it('parses a gzipped report whatever its filename says', () => {
    const report = parseTlsReportFileToResult(gzipSync(FIXTURE))
    expect(report?.policies).toHaveLength(2)
  })

  it('returns null for a DMARC aggregate XML file', () => {
    expect(
      parseTlsReportFileToResult(
        Buffer.from('<?xml version="1.0"?><feedback/>'),
      ),
    ).toBeNull()
  })

  it('returns null for JSON that is not a TLS report', () => {
    expect(
      parseTlsReportFileToResult(Buffer.from('{"hello":"world"}')),
    ).toBeNull()
  })
})

describe('extractTlsJsonFromBuffer', () => {
  it('returns null for gzip that does not hold JSON', () => {
    expect(
      extractTlsJsonFromBuffer(gzipSync(Buffer.from('<feedback/>'))),
    ).toBeNull()
  })
})
