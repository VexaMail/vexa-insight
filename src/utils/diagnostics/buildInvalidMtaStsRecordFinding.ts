import type { DiagnosticsFinding, DnsDiagnostics } from '@/types/diagnostics'
import { mtaStsFindingBase } from './mtaStsFindingBase'

/** Senders skip MTA-STS because of what the TXT name answers. */
export function buildInvalidMtaStsRecordFinding(
  dns: DnsDiagnostics,
): DiagnosticsFinding {
  const common = {
    ...mtaStsFindingBase(dns),
    severity: 'high',
    fix: null,
    tileValue: 'Invalid',
  } as const
  const count = dns.mtaSts.raw?.split('\n').length ?? 0
  if (count > 1) {
    return {
      ...common,
      state: 'Several records',
      detail: `${String(count)} MTA-STS records are published, so senders ignore all of them.`,
      recommendation: 'Keep one record, the one with the newest id.',
      tileHint: 'More than one record',
    }
  }
  return {
    ...common,
    state: 'Record does not validate',
    detail:
      'The TXT record must read v=STSv1; id=<policy id>, with letters and digits only in the id.',
    recommendation: `Publish it at _mta-sts.${dns.domain} in that form.`,
    tileHint: 'TXT does not parse',
  }
}
