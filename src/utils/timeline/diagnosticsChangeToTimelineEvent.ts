import { findingSeverityRanks } from '@/constants/diagnostics'
import type { DatedDiagnosticsChange, TimelineEvent } from '@/types/timeline'

/** A check that changed as a timeline entry that says which way it went. */
export function diagnosticsChangeToTimelineEvent(
  change: DatedDiagnosticsChange,
  domainName: string,
): TimelineEvent {
  const isBetter =
    findingSeverityRanks[change.toSeverity] >
    findingSeverityRanks[change.fromSeverity]
  const outcome = change.toSeverity === 'pass' ? 'now passes' : 'improved'
  return {
    at: change.checkedAt,
    kind: isBetter ? 'check_improved' : 'check_worsened',
    title: `${change.protocol} check ${isBetter ? outcome : 'got worse'}`,
    detail: `${change.fromState} \u2192 ${change.toState}`,
    href: `/diagnostics/${encodeURIComponent(domainName)}`,
  }
}
