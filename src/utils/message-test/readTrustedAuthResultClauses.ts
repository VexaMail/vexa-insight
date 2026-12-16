import type { AuthResultClause, HeaderField } from '@/types/message-test'
import { parseAuthResultClauses } from './parseAuthResultClauses'
import { readAuthservId } from './readAuthservId'

/**
 * The result clauses of every Authentication-Results field among the trusted
 * trace fields that carries the receiver's own authserv-id.
 */
export function readTrustedAuthResultClauses(
  trustedFields: HeaderField[],
  trustedReceiver: string,
): AuthResultClause[] {
  return trustedFields
    .filter(
      (field) =>
        field.name === 'authentication-results' &&
        readAuthservId(field.value) === trustedReceiver,
    )
    .flatMap((field) => parseAuthResultClauses(field.value))
}
