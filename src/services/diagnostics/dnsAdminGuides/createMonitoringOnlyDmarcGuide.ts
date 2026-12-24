import type { DiagnosticsAdminGuide, DnsDiagnostics } from '@/types/diagnostics'

export function createMonitoringOnlyDmarcGuide(
  dns: DnsDiagnostics,
): DiagnosticsAdminGuide {
  const source = dns.dmarcInherited?.source ?? dns.domain
  return {
    id: 'monitoring-only-dmarc',
    severity: 'medium',
    title: 'DMARC is monitoring only',
    summary: `The DMARC record at _dmarc.${source} covers the domain, but the policy receivers apply, \`none\`, does not block or quarantine mail that fails authentication.`,
    whyItMatters:
      'Monitoring helps you observe coverage, but it does not prevent spoofed mail from being delivered when authentication fails.',
    howToFix:
      'Once SPF and DKIM cover legitimate traffic, gradually raise the policy to `quarantine` and then to `reject`. Do this only after authorized senders are inventoried. If the record carries `t=y`, remove that tag: it lowers the policy by one level.',
    verifySteps: [
      `dig TXT _dmarc.${source} +short`,
      'Check that SPF and DKIM alignment remain stable before tightening the policy.',
      'Monitor aggregate reports after the change to catch false positives.',
    ],
  }
}
