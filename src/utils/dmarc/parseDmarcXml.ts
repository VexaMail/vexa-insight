import type {
  NormalizedEventPayload,
  ParseResult,
  RawReportPayload,
} from '@/types/dmarc'

import { assertDmarcReportLimits } from './assertDmarcReportLimits'
import { assertDmarcXmlSize } from './assertDmarcXmlSize'
import { assertSafeDmarcXml } from './assertSafeDmarcXml'
import { decodeReportXml } from './decodeReportXml'
import { feedbackRecordList } from './feedbackRecordList'
import { MAX_DMARC_RECORDS } from './maxDmarcRecords'
import { normalizeReportDomain } from './normalizeReportDomain'
import { parser } from './parser'
import { readReportMetadata } from './readReportMetadata'
import { recordToEvent } from './recordToEvent'
import { stripRootPrefix } from './stripRootPrefix'

/**
 * Parses DMARC aggregate report XML (RFC 7489) into ParseResult.
 * Uses safe XML parser; throws on invalid or missing required structure and on
 * values outside the limits of a plausible report.
 */
export function parseDmarcXml(xmlBuffer: Buffer): ParseResult {
  const rawXml = decodeReportXml(xmlBuffer)
  // The checks read exactly the text that is parsed.
  const xml = stripRootPrefix(rawXml)
  assertSafeDmarcXml(xml)
  assertDmarcXmlSize(xml)
  const obj = parser.parse(xml) as Record<string, unknown>
  const feedback = obj['feedback'] as Record<string, unknown> | undefined
  if (!feedback) {
    throw new Error('Invalid DMARC XML: missing feedback root')
  }

  const { reportId, orgName, email, beginTs, endTs } =
    readReportMetadata(feedback)

  const policy = feedback['policy_published'] as
    Record<string, unknown> | undefined
  const domain = normalizeReportDomain(policy?.['domain'])

  const rawReport: RawReportPayload = {
    reportId,
    orgName,
    beginDate: beginTs,
    endDate: endTs,
    rawXml,
    sourceEmail: email || null,
  }

  const records = feedbackRecordList(feedback)
  if (records.length > MAX_DMARC_RECORDS) {
    throw new Error('Invalid DMARC XML: too many records')
  }
  const events: NormalizedEventPayload[] = records.map((rec) =>
    recordToEvent(rec, beginTs, endTs),
  )

  const report: ParseResult = { rawReport, domain, events }
  assertDmarcReportLimits(report)
  return report
}
