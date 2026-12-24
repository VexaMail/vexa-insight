import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { describe, expect, it, vi } from 'vitest'
import { MAX_UNCOMPRESSED_SIZE } from '../src/utils/dmarc/constants'
import { extractXmlFromBuffer } from '../src/utils/dmarc/extractXmlFromBuffer'
import { MAX_DMARC_MARKUP } from '../src/utils/dmarc/maxDmarcMarkup'
import { parseDmarcXml } from '../src/utils/dmarc/parseDmarcXml'
import { parser } from '../src/utils/dmarc/parser'
import { parseDmarcAttachmentsFromParts } from '../src/utils/imap/parseDmarcAttachmentsFromParts'

function reportXml({
  count = '1',
  begin = '1700000000',
  end = '1700086400',
  domain = 'example.com',
  reportId = 'r1',
  records = 1,
} = {}): Buffer {
  const record = `<record><row><source_ip>192.0.2.1</source_ip><count>${count}</count></row></record>`
  return Buffer.from(
    `<feedback><report_metadata><org_name>o</org_name><report_id>${reportId}</report_id><date_range><begin>${begin}</begin><end>${end}</end></date_range></report_metadata><policy_published><domain>${domain}</domain></policy_published>${record.repeat(records)}</feedback>`,
  )
}

const NEXT_WEEK = Math.floor(Date.now() / 1000) + 7 * 86_400
const FUTURE_PERIOD = {
  begin: String(NEXT_WEEK - 86_400),
  end: String(NEXT_WEEK),
}

const OVERSIZED_GZIP = gzipSync(
  Buffer.alloc(MAX_UNCOMPRESSED_SIZE + 1024, 0x41),
)

describe('DMARC parser hardening', () => {
  it('accepts a plausible report', () => {
    expect(parseDmarcXml(reportXml()).events[0]?.count).toBe(1)
  })

  it('reads epoch dates with a fraction', () => {
    const { rawReport } = parseDmarcXml(reportXml({ begin: '1700000000.5' }))
    expect(rawReport.beginDate).toBe(1_700_000_000)
  })

  it.each([
    ['a negative count', { count: '-5' }, /message count/],
    ['an unsafe count', { count: '99999999999999999999' }, /message count/],
    ['a count over the limit', { count: '1000000001' }, /message count/],
    [
      'counts that add up over the limit',
      { count: '600000000', records: 2 },
      /message count/,
    ],
    ['a report from the future', FUTURE_PERIOD, /date range/],
    ['a period of years', { begin: '1600000000' }, /date range/],
    ['a reversed date range', { begin: '1700086401' }, /date range/],
    ['a report without a domain', { domain: '' }, /missing policy domain/],
    ['a blank domain', { domain: ' ' }, /missing policy domain/],
    ['a report without dates', { begin: '', end: '' }, /date range/],
    ['a period at zero', { begin: '0', end: '0' }, /date range/],
    [
      'ISO dates',
      { begin: '2024-01-01T00:00:00Z', end: '2024-01-02T00:00:00Z' },
      /date range/,
    ],
    ['an overlong domain', { domain: 'a'.repeat(254) }, /domain is too long/],
    ['an overlong report id', { reportId: 'a'.repeat(513) }, /report id/],
    ['too many records', { records: 50_001 }, /too many records/],
  ])('refuses %s', (_name, input, message) => {
    expect(() => parseDmarcXml(reportXml(input))).toThrow(message)
  })

  it.each([
    ['records', reportXml({ records: 50_001 }), /too many records/],
    [
      'elements',
      Buffer.from(`<feedback>${'<a/>'.repeat(MAX_DMARC_MARKUP)}</feedback>`),
      /too many elements/,
    ],
  ])('counts the %s before it parses', (_name, xml, message) => {
    const parse = vi.spyOn(parser, 'parse')
    expect(() => parseDmarcXml(xml)).toThrow(message)
    expect(parse).not.toHaveBeenCalled()
    parse.mockRestore()
  })

  it('accepts a report at the record limit', () => {
    const report = parseDmarcXml(reportXml({ records: 50_000 }))
    expect(report.events).toHaveLength(50_000)
  })

  it('refuses XML with DOCTYPE', () => {
    const xml = readFileSync(
      path.join(__dirname, 'fixtures', 'dmarc', 'billion-laughs.xml'),
    )
    expect(() => parseDmarcXml(xml)).toThrow(/DOCTYPE/)
  })

  it('caps gunzip output size', async () => {
    const out = await extractXmlFromBuffer(OVERSIZED_GZIP, 'big.xml.gz')
    expect(out).toBeNull()
  })

  it('takes each extracted file off the budget', async () => {
    const xml = reportXml()
    const budget = { remaining: xml.length * 2 - 1 }
    const gzipped = gzipSync(xml)
    expect(await extractXmlFromBuffer(gzipped, 'a.xml.gz', budget)).toEqual(xml)
    expect(await extractXmlFromBuffer(gzipped, 'b.xml.gz', budget)).toBeNull()
    expect(budget.remaining).toBe(0)
  })

  it('shares one budget between the parts of a message', async () => {
    const meta = { filename: 'r.xml.gz' }
    const report = { content: gzipSync(reportXml()), meta }
    const parsed = await parseDmarcAttachmentsFromParts(
      { 1: report, 2: { content: OVERSIZED_GZIP, meta }, 3: report },
      ['1', '2', '3'],
      null,
    )
    expect(parsed).toHaveLength(1)
  })
})
