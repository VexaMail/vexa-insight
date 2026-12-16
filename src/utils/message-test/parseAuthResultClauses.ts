import type { AuthResultClause } from '@/types/message-test'
import { parseAuthResultClause } from './parseAuthResultClause'
import { stripAuthResultNoise } from './stripAuthResultNoise'

/** The result clauses of one Authentication-Results value, in order. */
export function parseAuthResultClauses(
  authResults: string,
): AuthResultClause[] {
  return stripAuthResultNoise(authResults)
    .split(';')
    .slice(1)
    .map(parseAuthResultClause)
    .filter((clause): clause is AuthResultClause => clause !== null)
}
