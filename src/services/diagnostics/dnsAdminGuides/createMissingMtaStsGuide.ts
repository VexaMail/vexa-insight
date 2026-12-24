import { defaultMtaStsMaxAge } from '@/constants/diagnostics'
import type { DiagnosticsAdminGuide, DnsDiagnostics } from '@/types/diagnostics'
import { uniqueMxRecords } from '@/utils/diagnostics'

export function createMissingMtaStsGuide(
  dns: DnsDiagnostics,
): DiagnosticsAdminGuide {
  const mxLines = uniqueMxRecords(dns.mx).map(
    ({ exchange }) => `\`mx: ${exchange.replace(/\.$/, '')}\``,
  )
  return {
    id: 'missing-mta-sts',
    severity: 'medium',
    title: 'MTA-STS is not published',
    summary:
      'The domain does not publish an MTA-STS policy to protect inbound SMTP delivery with validated TLS.',
    whyItMatters:
      'Without MTA-STS, a man-in-the-middle attacker can force downgrades or exploit insecure MX handling when other MTAs negotiate delivery to your domain.',
    howToFix:
      `Publish \`v=STSv1; id=1\` at _mta-sts.${dns.domain} and serve \`https://mta-sts.${dns.domain}/.well-known/mta-sts.txt\` with ` +
      `the lines \`version: STSv1\`, \`mode: testing\`, \`max_age: ${String(defaultMtaStsMaxAge)}\` and ${mxLines.length > 0 ? mxLines.join(', ') : 'one `mx:` line per MX host'}. ` +
      'Change the id whenever the file changes, and move to `mode: enforce` once TLS-RPT reports show no failures. The record generator tab has both texts ready to copy.',
    verifySteps: [
      `dig TXT _mta-sts.${dns.domain} +short`,
      `curl -i https://mta-sts.${dns.domain}/.well-known/mta-sts.txt`,
      'Check that the `mx:` entries in the file match your real MX hosts.',
    ],
  }
}
