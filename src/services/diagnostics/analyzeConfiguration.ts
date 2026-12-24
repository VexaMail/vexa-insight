import type { SpfCheckResult } from '@/types/diagnostics'
import { findSpfAllTerm } from '@/utils/spf'
import { SPF_ENFORCEMENT_DETAILS } from './spfEnforcementDetails'

export function analyzeConfiguration(spf: string): SpfCheckResult[] {
  const checks: SpfCheckResult[] = []

  const all = findSpfAllTerm(spf)
  if (all) {
    checks.push({
      name: 'Strict enforcement (-all)',
      passed: all.qualifier === '-',
      detail: SPF_ENFORCEMENT_DETAILS[all.qualifier],
    })
  }

  const hasPtrMechanism = / ptr[: ]/i.test(spf) || spf.endsWith(' ptr')
  checks.push({
    name: 'No deprecated PTR mechanism',
    passed: !hasPtrMechanism,
    detail: hasPtrMechanism
      ? 'PTR mechanism is deprecated (RFC 7208) and should be removed.'
      : 'No deprecated PTR mechanism found.',
  })

  return checks
}
