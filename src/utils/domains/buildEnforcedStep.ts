import type { NextEnforcementStep, PublishedDmarcPolicy } from '@/types/domains'

/** What is left at `p=reject` in full: subdomains with a weaker policy. */
export function buildEnforcedStep(
  policy: PublishedDmarcPolicy,
): NextEnforcementStep | null {
  const { subdomainPolicy } = policy
  if (subdomainPolicy === null || subdomainPolicy === 'reject') return null
  return {
    headline: 'Extend p=reject to the subdomains',
    detail: `The record sets sp=${subdomainPolicy} for them. Remove sp, or set it to reject, once the mail of the subdomains passes DMARC.`,
    simulations: [],
  }
}
