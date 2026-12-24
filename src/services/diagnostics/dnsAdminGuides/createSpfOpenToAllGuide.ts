import type { DiagnosticsAdminGuide, DnsDiagnostics } from '@/types/diagnostics'

export function createSpfOpenToAllGuide(
  dns: DnsDiagnostics,
): DiagnosticsAdminGuide {
  return {
    id: 'spf-open-to-all',
    severity: 'high',
    title: 'SPF authorizes every sender',
    summary:
      dns.spfWarning ?? 'The record passes SPF for every sending address.',
    whyItMatters:
      'With `+all` or a bare `all`, any server passes SPF for this domain, so a spoofed message also passes DMARC through SPF alignment.',
    howToFix:
      'List every legitimate sender with `include`, `ip4`, `ip6`, `a` or `mx`, then end the record in `~all`. Move to `-all` once DMARC reports show no legitimate sender is missing.',
    verifySteps: [
      `dig TXT ${dns.domain} +short`,
      'Confirm the record ends in `~all` or `-all`.',
      'Monitor DMARC reports after the change to catch senders you did not list.',
    ],
  }
}
