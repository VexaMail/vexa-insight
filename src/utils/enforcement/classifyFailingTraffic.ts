import {
  ENFORCEMENT_THRESHOLDS,
  VERDICT_TRAFFIC_KINDS,
} from '@/constants/enforcement'
import type {
  EnforcementSourceInput,
  FailingTrafficKind,
} from '@/types/enforcement'

/**
 * How one source's failing mail is read; see `FailingTrafficKind`. An
 * operator's verdict wins over what the reports suggest.
 */
export function classifyFailingTraffic(
  source: EnforcementSourceInput,
): FailingTrafficKind {
  if (source.verdict) return VERDICT_TRAFFIC_KINDS[source.verdict]
  const category = source.sender?.category
  if (category === 'mailing-list' || category === 'mailbox-provider') {
    return 'forwarded'
  }
  const passRate =
    source.messages === 0 ? 0 : source.passingMessages / source.messages
  if (passRate >= ENFORCEMENT_THRESHOLDS.legitimatePassRate) return 'legitimate'
  if (category !== undefined) return 'legitimate'
  return 'unknown'
}
