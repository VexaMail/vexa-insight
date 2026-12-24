import { ENFORCEMENT_THRESHOLDS } from '@/constants/enforcement'
import type { NextEnforcementStep } from '@/types/domains'
import type { EnforcementReadiness } from '@/types/enforcement'

/** Says how much report data is missing before the policy can be judged. */
export function buildCollectReportsStep(
  readiness: EnforcementReadiness,
): NextEnforcementStep {
  const { minMessages, minReportDays } = ENFORCEMENT_THRESHOLDS
  return {
    headline: 'Collect more reports before changing the policy',
    detail: `The last ${String(readiness.days)} days hold ${readiness.totalMessages.toLocaleString('en-US')} messages over ${String(readiness.reportDays)} report days. At least ${String(minMessages)} messages over ${String(minReportDays)} days are needed to judge it.`,
    simulations: [],
  }
}
