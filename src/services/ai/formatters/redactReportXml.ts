import { trimEdgePunctuation } from '@/utils/strings'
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
  const ipRedacted = xml
    .replace(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g, labelIp)
    .replace(/(?<![\w:])[\da-f:]{2,39}(?![\w:])/gi, (match) =>
      isIP(match) === 6 ? labelIp(match) : match,
    )

  // Avoid a potentially catastrophic-backtracking regex by doing a lightweight
  // token scan instead of a complex pattern.
  const emailRedacted = ipRedacted
    .split(/\s+/)
    .map((token) => {
      if (!token.includes('@')) return token

      const trimmed = trimEdgePunctuation(token)
      const atIndex = trimmed.indexOf('@')
      if (atIndex <= 0 || atIndex === trimmed.length - 1) return token
      if (trimmed.indexOf('@', atIndex + 1) !== -1) return token

      return token.replace(trimmed, '[redacted-email]')
    })
    .join(' ')

  return emailRedacted
}
