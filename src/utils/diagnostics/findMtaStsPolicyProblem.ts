import type { MtaStsPolicyFields } from '@/types/diagnostics'

/** The first reason senders treat a policy body as no policy, or null. */
export function findMtaStsPolicyProblem(
  version: string | null,
  { mode, fileAge, mxRecords }: Omit<MtaStsPolicyFields, 'policyProblem'>,
): string | null {
  if (version !== 'STSv1') return 'it has no version: STSv1 line'
  if (!['enforce', 'testing', 'none'].includes(mode ?? '')) {
    return 'its mode is not enforce, testing or none'
  }
  if (!/^\d{1,10}$/.test(fileAge ?? '')) return 'it has no valid max_age line'
  return mode !== 'none' && mxRecords.length === 0 ? 'it has no mx line' : null
}
