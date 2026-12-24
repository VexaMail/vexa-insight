import type { EnforcementReadiness, PctSimulation } from '@/types/enforcement'

/**
 * Scales the failing mail of the window to a `pct=` share. Receivers sample
 * messages, so this is the expected value; it rounds up so that a small loss
 * never reads as none.
 */
export function simulatePct(
  readiness: Pick<EnforcementReadiness, 'failingMessages' | 'failingByKind'>,
  pct: number,
): PctSimulation {
  const share = (messages: number) => Math.ceil((messages * pct) / 100)
  return {
    pct,
    affectedMessages: share(readiness.failingMessages),
    legitimateMessagesAffected: share(readiness.failingByKind.legitimate),
  }
}
