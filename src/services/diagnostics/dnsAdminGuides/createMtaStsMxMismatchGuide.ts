import type { DiagnosticsAdminGuide, DnsDiagnostics } from '@/types/diagnostics'
import { uncoveredMtaStsHosts } from '@/utils/diagnostics'

export function createMtaStsMxMismatchGuide(
  dns: DnsDiagnostics,
): DiagnosticsAdminGuide {
  const hosts = uncoveredMtaStsHosts(dns)
  return {
    id: 'mtasts-mx-mismatch',
    severity: 'high',
    title: 'The MTA-STS policy leaves out MX hosts',
    summary: `The policy is in \`mode: enforce\` but does not list ${hosts.join(', ')}.`,
    whyItMatters:
      'Senders that support MTA-STS refuse to deliver to an MX host that the policy does not list, so inbound mail is lost.',
    howToFix: `Add ${hosts.map((host) => `\`mx: ${host}\``).join(', ')} to the policy file, then change the \`id\` of the TXT record so senders read it again.`,
    verifySteps: [
      `dig MX ${dns.domain} +short`,
      `curl -i https://mta-sts.${dns.domain}/.well-known/mta-sts.txt`,
    ],
  }
}
