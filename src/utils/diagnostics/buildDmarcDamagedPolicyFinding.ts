import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { findDmarcPolicyDamage } from '@/utils/dmarc-record'
import { dmarcFindingBase } from './dmarcFindingBase'

/** The finding for policy tags receivers cannot read, or null when they can. */
export function buildDmarcDamagedPolicyFinding(
  dns: DnsDiagnostics,
  record: string,
): DiagnosticsFinding | null {
  const damage = findDmarcPolicyDamage(record)
  if (damage === null) return null
  return {
    ...dmarcFindingBase(dns),
    severity: 'high',
    state: 'Damaged policy, applied as p=none',
    detail: `${damage} Receivers keep sending reports but act as if the record said p=none.`,
    recommendation:
      'Correct the policy tags: p is required, and p, sp and np accept none, quarantine or reject.',
    fix: null,
    tileValue: 'p=none',
    tileHint: 'Damaged policy',
  }
}
