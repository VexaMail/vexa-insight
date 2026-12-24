import type { AuthResultClause } from '@/types/message-test'
import { cleanAuthResults } from '@/utils/mail-headers'
import { parseAuthResultClause } from './parseAuthResultClause'

/** The result clauses of one Authentication-Results value, in order. */
export function parseAuthResultClauses(
  authResults: string,
): AuthResultClause[] {
  return cleanAuthResults(authResults)
    .split(';')
    .slice(1)
    .map(parseAuthResultClause)
    .filter((clause): clause is AuthResultClause => clause !== null)
}
