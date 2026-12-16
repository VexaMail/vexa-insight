import type { PublicCheck } from '../../types/public-check/PublicCheck'

export function publicCheckStatus(
  check: PublicCheck | undefined,
): PublicCheck['status'] | null {
  return check?.status ?? null
}
