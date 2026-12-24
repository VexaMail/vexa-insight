import {
  detectReportFormat,
  parseDmarcFileToResult,
  parseDmarcXml,
} from '@/utils/dmarc'
import { parseTlsReportFileToResult } from '@/utils/tlsrpt'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
import { describe, expect, it } from 'vitest'
import { buildZip } from './setup/buildZip'

const FIXTURES = path.join(__dirname, 'fixtures')
const XML = readFileSync(path.join(FIXTURES, 'dmarc', 'google.xml'), 'utf-8')
const PLAIN = Buffer.from(XML)
const EXPECTED = parseDmarcXml(PLAIN)

// What the mail path calls a part that has no filename.
const NAMELESS = 'attachment'
const NAMED = 'report.xml'

const prefixed = (xml: string) =>
  xml.replaceAll(/<(\/?)([a-z])/g, (_match, slash: string, letter: string) =>
    ['<', slash, 'ns2:', letter].join(''),
  )
const utf16le = (xml: string) => Buffer.from(`\uFEFF${xml}`, 'utf16le')

describe('forms a valid report can come in', () => {
  it.each([
    ['gzip without an extension', gzipSync(PLAIN), NAMELESS],
    ['gzip named .xml', gzipSync(PLAIN), NAMED],
    [
      'a zip without an extension',
      buildZip([{ name: 'r.xml', content: PLAIN }]),
      NAMELESS,
    ],
    ['XML named .gz', PLAIN, 'report.xml.gz'],
    ['a UTF-8 byte order mark', Buffer.from(`\uFEFF${XML}`), NAMELESS],
    ['UTF-16 LE', utf16le(XML), NAMED],
    ['UTF-16 BE', utf16le(XML).swap16(), NAMED],
    ['a prefixed namespace', Buffer.from(prefixed(XML)), NAMED],
  ])('reads %s', async (_name, content, filename) => {
    const report = await parseDmarcFileToResult(content, filename)
    expect(report?.domain).toBe(EXPECTED.domain)
    expect(report?.rawReport.reportId).toBe(EXPECTED.rawReport.reportId)
    expect(report?.events).toEqual(EXPECTED.events)
  })

  it('refuses DOCTYPE in UTF-16 too', () => {
    const xml = XML.replace('<feedback', '<!DOCTYPE feedback><feedback')
    expect(() => parseDmarcXml(utf16le(xml))).toThrow(/DOCTYPE/)
  })

  it('counts the records of a prefixed report before it parses', () => {
    const records = '<ns2:record/>'.repeat(50_001)
    const xml = `<ns2:feedback>${records}</ns2:feedback>`
    expect(() => parseDmarcXml(Buffer.from(xml))).toThrow(/too many records/)
  })

  it('does not take an extension element for a standard one', () => {
    const xml = XML.replace(
      '</feedback>',
      '<ext:policy_published><domain>example.org</domain></ext:policy_published></feedback>',
    )
    expect(parseDmarcXml(Buffer.from(xml)).domain).toBe(EXPECTED.domain)
  })

  it('leaves a file it does not know to the other parsers', () => {
    expect(detectReportFormat(Buffer.from('{"a":1}'), NAMELESS)).toBeNull()
  })

  it('reads a TLS report that starts with a byte order mark', () => {
    const json = readFileSync(
      path.join(FIXTURES, 'tlsrpt', 'sts-with-failures.json'),
      'utf-8',
    )
    const report = parseTlsReportFileToResult(Buffer.from(`\uFEFF${json}`))
    expect(report?.policies).toHaveLength(2)
    expect(report?.rawJson).toBe(json)
  })
})
