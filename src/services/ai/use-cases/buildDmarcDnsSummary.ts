import type { DnsDiagnostics } from '@/types/diagnostics'
import type { DiagnosticsDnsSummary } from '../contracts/DiagnosticsDnsSummary'

/** The DMARC part of the AI summary, from the domain's record or a parent's. */
export function buildDmarcDnsSummary(
  dns: DnsDiagnostics,
): Pick<
  DiagnosticsDnsSummary,
  | 'dmarcRecord'
  | 'dmarcPolicy'
  | 'dmarcInheritedFrom'
  | 'dmarcValid'
  | 'dmarcWarnings'
  | 'dmarcTags'
> {
  const inherited = dns.dmarcInherited
  return {
    dmarcRecord: dns.dmarc ?? inherited?.record ?? null,
    dmarcPolicy: inherited?.policy ?? dns.dmarcPolicy,
    dmarcInheritedFrom: inherited?.source ?? null,
    dmarcValid: dns.dmarcValid || Boolean(inherited),
    dmarcWarnings: dns.dmarcWarnings,
    dmarcTags: dns.dmarcTags.map((tag) => ({
      tag: tag.tag,
      value: tag.value,
      description: tag.description,
    })),
  }
}
