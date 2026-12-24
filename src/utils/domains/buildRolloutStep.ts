import { PCT_STEPS } from '@/constants/enforcement'
import type { NextEnforcementStep } from '@/types/domains'
import type { EnforcementReadiness } from '@/types/enforcement'
import { simulatePct } from '@/utils/enforcement'

/**
 * The next `pct=` step of a policy. With no legitimate failure left there is
 * nothing to roll out gradually, so the full policy is advised at once.
 */
export function buildRolloutStep(
  policy: string,
  currentPct: number,
  readiness: EnforcementReadiness,
): NextEnforcementStep {
  const simulations = PCT_STEPS.filter((pct) => pct > currentPct).map((pct) =>
    simulatePct(readiness, pct),
  )
  const next =
    readiness.failingByKind.legitimate === 0
      ? 100
      : (simulations[0]?.pct ?? 100)
  if (next === 100) {
    return {
      headline: `Publish p=${policy} for all mail`,
      detail:
        'Leave pct out of the record: the policy then covers every failing message.',
      simulations,
    }
  }
  return {
    headline: `Publish p=${policy}; pct=${String(next)}`,
    detail:
      'Receivers that follow RFC 9989 ignore pct and apply the policy to all failing mail, so count on the full effect at those.',
    simulations,
  }
}
