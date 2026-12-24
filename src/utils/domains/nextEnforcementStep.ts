import type { NextEnforcementStep, PublishedDmarcPolicy } from '@/types/domains'
import type { EnforcementReadiness } from '@/types/enforcement'
import { appliedPolicyPct } from './appliedPolicyPct'
import { buildCollectReportsStep } from './buildCollectReportsStep'
import { buildEnforcedStep } from './buildEnforcedStep'
import { buildFixSendersStep } from './buildFixSendersStep'
import { buildRolloutStep } from './buildRolloutStep'

/**
 * The concrete next change on the way to `p=reject`, from the policy the
 * latest report quoted and the readiness check. Null when nothing is left.
 */
export function nextEnforcementStep(
  policy: PublishedDmarcPolicy | null,
  readiness: EnforcementReadiness,
): NextEnforcementStep | null {
  if (!policy?.policy) {
    return {
      headline: 'Get a first report that quotes the policy',
      detail:
        'No aggregate report has quoted a DMARC policy yet. Check that the record has a rua= address and that reports arrive.',
      simulations: [],
    }
  }
  if (readiness.verdict === 'fix-first') return buildFixSendersStep(readiness)
  const pct = appliedPolicyPct(policy)
  if (policy.policy === 'reject' && pct === 100) {
    return buildEnforcedStep(policy)
  }
  if (readiness.verdict === 'insufficient-data') {
    return buildCollectReportsStep(readiness)
  }
  if (policy.policy === 'none') {
    return buildRolloutStep('quarantine', 0, readiness)
  }
  if (policy.testing) {
    return {
      headline: 'End test mode: remove t=y from the record',
      detail: `Until then receivers are asked to treat failing mail one level below p=${policy.policy}.`,
      simulations: [],
    }
  }
  return pct < 100
    ? buildRolloutStep(policy.policy, pct, readiness)
    : buildRolloutStep('reject', 0, readiness)
}
