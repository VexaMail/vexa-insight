import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { readDmarcTags, toEffectiveDmarcRecord } from '@/utils/dmarc-record'
import { dmarcFindingBase } from './dmarcFindingBase'
import { withoutDmarcTag } from './withoutDmarcTag'

/** The finding for a policy that `t=y` lowers, or null when none does. */
export function buildDmarcTestModeFinding(
  dns: DnsDiagnostics,
  record: string,
): DiagnosticsFinding | null {
  // From the record, not `dns.dmarcPolicy`: older stored runs did not apply `t`.
  const published = readDmarcTags(record).get('p')?.toLowerCase()
  const applied = readDmarcTags(toEffectiveDmarcRecord(record)).get('p')
  if (!published || !applied || published === applied.toLowerCase()) return null
  return {
    ...dmarcFindingBase(dns),
    severity: applied === 'none' ? 'medium' : 'low',
    state: `p=${published} in test mode (t=y)`,
    detail: `t=y asks receivers to apply the policy one level lower, as p=${applied}.`,
    recommendation: `Remove t=y once reports show every legitimate sender passing, so p=${published} applies in full.`,
    fix: {
      host: `_dmarc.${dns.domain}`,
      value: withoutDmarcTag(record, 't'),
    },
    tileValue: `p=${published}`,
    tileHint: 'Test mode',
  }
}
