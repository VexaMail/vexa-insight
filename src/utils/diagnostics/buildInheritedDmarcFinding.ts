import type {
  DiagnosticsFinding,
  DnsDiagnostics,
  InheritedDmarc,
} from '@/types/diagnostics'
import { dmarcFindingBase } from './dmarcFindingBase'

/** The finding for a domain covered by the DMARC record of a parent. */
export function buildInheritedDmarcFinding(
  dns: DnsDiagnostics,
  { source, record, policy }: InheritedDmarc,
): DiagnosticsFinding {
  const enforced = policy === 'reject'
  const partial = policy === 'quarantine'
  return {
    ...dmarcFindingBase(dns),
    severity: enforced ? 'pass' : partial ? 'low' : 'medium',
    state: `p=${policy} inherited from ${source}`,
    observed: record,
    detail: `Nothing at _dmarc.${dns.domain}, so receivers apply the record of ${source}, which also decides where reports go.`,
    recommendation: enforced
      ? 'No change needed. Publish a record here only if this domain needs its own policy or reports.'
      : `Tighten the policy at _dmarc.${source}, or publish a record at _dmarc.${dns.domain} if this domain needs its own.`,
    fix: null,
    tileValue: `p=${policy}`,
    tileHint: `From ${source}`,
  }
}
