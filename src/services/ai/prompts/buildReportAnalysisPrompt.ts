import type { AnalysisPrompt } from '@/types/ai'
import type { ReportAnalysisInput } from '../contracts'
import { createIpLabeler } from '../formatters/createIpLabeler'
import { formatPassRate } from '../formatters/formatPassRate'
import { formatReportEventLines } from '../formatters/formatReportEventLines'
import { formatUnixDay } from '../formatters/formatUnixDay'
import { redactReportXml } from '../formatters/redactReportXml'
import { REPORT_ANALYSIS_SYSTEM } from './reportAnalysisSystem'
import { summarizeReportEvents } from './summarizeReportEvents'
import { truncateReportXml } from './truncateReportXml'
import { wrapUntrustedData } from './wrapUntrustedData'

/**
 * Builds system and user prompts for a DMARC report analysis.
 * Redacts PII, then truncates large XML, so a cut address is never sent.
 */
export function buildReportAnalysisPrompt(
  input: ReportAnalysisInput,
): AnalysisPrompt {
  const labelIp = createIpLabeler()
  const eventLines = formatReportEventLines(input.events, labelIp)
  const redactedXml = truncateReportXml(redactReportXml(input.rawXml, labelIp))
  const domainList =
    input.relatedDomains.length > 0
      ? input.relatedDomains.map((d) => d.domainName).join(', ')
      : 'unknown'
  const totals = summarizeReportEvents(input.events)
  const { totalMessages } = totals

  const reportData = `REPORT METADATA:
- Organization: ${input.orgName}
- Report ID: ${String(input.reportId)}
- Period: ${formatUnixDay(input.beginDate)} to ${formatUnixDay(input.endDate)}
- Related domains: ${domainList}

AUTHENTICATION SUMMARY:
- Total messages: ${String(totalMessages)}
- SPF pass: ${formatPassRate(totals.spfPassCount, totalMessages)}
- DKIM pass: ${formatPassRate(totals.dkimPassCount, totalMessages)}
- SPF aligned: ${String(totals.spfAlignedCount)}/${String(totalMessages)}
- DKIM aligned: ${String(totals.dkimAlignedCount)}/${String(totalMessages)}
- Dispositions: ${totals.dispositionSummary || 'none'}

EVENT DETAILS (${String(input.events.length)} records):
${eventLines}

REDACTED XML (for reference):
${redactedXml}`

  return {
    systemPrompt: REPORT_ANALYSIS_SYSTEM,
    userPrompt: `Analyze the following DMARC report and provide actionable insights.\n\n${wrapUntrustedData(reportData)}`,
  }
}
