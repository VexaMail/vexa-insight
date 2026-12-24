import { isIP } from 'node:net'

/**
 * Redacts PII from DMARC report XML before sending to an AI provider.
 * - IP addresses → labels (ip_1), the same ones the event lines use.
 * - Email addresses → [redacted-email].
 * Preserves the rest of the XML structure for analysis.
 */
export function redactReportXml(
  xml: string,
  labelIp: (ip: string) => string,
): string {
  // Runs of text between markup, separators and whitespace. An apostrophe or
  // an escaped ampersand inside a run can belong to an address, so it stays.
  // One step per character: no backtracking on hostile input.
  const textRun = /(?:[^\s<>"'`(),:;&[\]]|&(?:amp|apos);|\b'\b)+/g

  return xml
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, labelIp)
    .replace(/(?<![\w:])[\da-f:]{2,39}(?![\w:])/gi, (match) =>
      isIP(match) === 6 ? labelIp(match) : match,
    )
    .replace(textRun, (run) =>
      run.indexOf('@') > 0 ? '[redacted-email]' : run,
    )
    .replace(/\s+/g, ' ')
}
