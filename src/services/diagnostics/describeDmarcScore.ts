import { describeDmarcDeductions } from './describeDmarcDeductions'

/** One sentence with the policy receivers apply and what costs it points. */
export function describeDmarcScore(record: string, policy: string): string {
  const notes = describeDmarcDeductions(record, policy)
  return notes.length > 0
    ? `Policy p=${policy}: ${notes.join('; ')}.`
    : `Policy p=${policy} with aggregate reporting enabled.`
}
