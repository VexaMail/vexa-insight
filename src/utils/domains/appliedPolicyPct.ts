import type { PublishedDmarcPolicy } from '@/types/domains'

/**
 * Share of failing mail the policy asks receivers to act on. Test mode counts
 * as 0: RFC 9989 (appendix A.6) defines `t=y` as the successor of `pct=0`.
 */
export function appliedPolicyPct(
  policy: Pick<PublishedDmarcPolicy, 'pct' | 'testing'>,
): number {
  return policy.testing ? 0 : Math.min(policy.pct ?? 100, 100)
}
