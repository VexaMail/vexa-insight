import type { PublicCheck } from '../../types/public-check/PublicCheck'
import type { PublicDmarcPolicy } from '../../types/public-check/PublicDmarcPolicy'
import { scorePublicDmarcPolicy } from './scorePublicDmarcPolicy'

/** The check of a record receivers ignore, or whose policy tags they do. */
export function buildDamagedDmarcCheck(
  record: string,
  policy: PublicDmarcPolicy,
  damage: string | null,
): PublicCheck {
  return {
    name: 'DMARC',
    status: 'attention',
    points: scorePublicDmarcPolicy(policy),
    summary: policy.valid
      ? 'The DMARC policy is damaged, so receivers apply p=none.'
      : 'The DMARC record needs correction.',
    recommendation: policy.valid ? (damage ?? '') : policy.issues.join(' '),
    records: [record],
  }
}
