import type { PublicCheck } from '../../types/public-check/PublicCheck'

export function publicSummaryChanged(
  was: PublicCheck | undefined,
  now: PublicCheck | undefined,
): boolean {
  return !!was && !!now && was.summary !== now.summary
}
