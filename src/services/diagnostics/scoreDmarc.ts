import { domainScoreWeights } from '@/constants/diagnostics'
import type { DnsDiagnostics, DomainScoreCheck } from '@/types/diagnostics'
import { toSubdomainDmarcRecord } from '@/utils/dmarc-record'
import { describeDmarcScore } from './describeDmarcScore'
import { scoreDmarcPolicy } from './scoreDmarcPolicy'

export function scoreDmarc(dns: DnsDiagnostics): DomainScoreCheck {
  const base = {
    id: 'dmarc',
    label: 'DMARC',
    max: domainScoreWeights.dmarc,
    weight: 'core',
  } as const

  if (dns.dmarc === null && dns.dmarcInherited) {
    const { source, record, policy } = dns.dmarcInherited
    const applied = toSubdomainDmarcRecord(record)
    return {
      ...base,
      earned: scoreDmarcPolicy(applied, policy),
      detail: `Inherited from ${source}. ${describeDmarcScore(applied, policy)}`,
    }
  }

  if (dns.dmarc === null) {
    return {
      ...base,
      earned: 0,
      detail: 'No DMARC record. Start with p=none and a rua address.',
    }
  }

  if (!dns.dmarcValid) {
    return {
      ...base,
      earned: 5,
      detail:
        'DMARC record found but invalid. Fix the syntax before tightening the policy.',
    }
  }

  const policy = dns.dmarcPolicy ?? 'none'

  return {
    ...base,
    earned: scoreDmarcPolicy(dns.dmarc, policy),
    detail: describeDmarcScore(dns.dmarc, policy),
  }
}
