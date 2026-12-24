import type { PublicCheck } from '../../types/public-check/PublicCheck'
import { findDmarcPolicyDamage } from '../../utils/dmarc-record/findDmarcPolicyDamage'
import { buildDamagedDmarcCheck } from './buildDamagedDmarcCheck'
import { describePublicTestMode } from './describePublicTestMode'
import { parsePublicDmarcPolicy } from './parsePublicDmarcPolicy'
import { scorePublicDmarcPolicy } from './scorePublicDmarcPolicy'

export function buildPublishedDmarcCheck(record: string): PublicCheck {
  const policy = parsePublicDmarcPolicy(record)
  const damage = findDmarcPolicyDamage(record)
  if (!policy.valid || damage !== null)
    return buildDamagedDmarcCheck(record, policy, damage)
  const monitoring = policy.policy === 'none' || policy.percentage === 0
  return {
    name: 'DMARC',
    status: monitoring || policy.percentage < 100 ? 'info' : 'pass',
    points: scorePublicDmarcPolicy(policy),
    summary: `Valid DMARC record: p=${policy.policy ?? 'unknown'}${describePublicTestMode(record, policy.policy)}; policy percentage ${String(policy.percentage)}%.`,
    recommendation: monitoring
      ? 'Monitoring mode is a valid policy, not a configuration error. It requests no quarantine or rejection. Collect reports and confirm legitimate senders before tightening enforcement.'
      : 'This is a published policy, not proof that messages pass authentication. Monitor aggregate reports before changing it.',
    records: [record],
  }
}
