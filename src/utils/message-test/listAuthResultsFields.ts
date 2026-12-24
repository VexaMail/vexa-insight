import type { AuthResultsField, HeaderField } from '@/types/message-test'
import { parseAuthResultClauses } from './parseAuthResultClauses'
import { readAuthservId } from './readAuthservId'
import { readTrustedTraceFields } from './readTrustedTraceFields'

/** Every Authentication-Results field, top to bottom, and its origin. */
export function listAuthResultsFields(
  fields: HeaderField[],
  trustedReceiver: string,
): AuthResultsField[] {
  const trusted = new Set(readTrustedTraceFields(fields, trustedReceiver))
  return fields
    .filter((field) => field.name === 'authentication-results')
    .map((field, id) => {
      const name = readAuthservId(field.value)
      // Some servers leave their name out and start with the first result.
      const server = name === '' || name.includes('=') ? null : name
      const origin = trusted.has(field) ? 'receiver' : 'unproven'
      return {
        id,
        origin:
          server !== null && server === trustedReceiver ? origin : 'other',
        server,
        clauses: parseAuthResultClauses(
          server === null ? `;${field.value}` : field.value,
        ),
      }
    })
}
