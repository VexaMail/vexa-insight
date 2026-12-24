import { cleanHeaderValue } from './cleanHeaderValue'

/**
 * An Authentication-Results value ready to be split into clauses and
 * `name=value` pairs: without comments, and with the characters that separate
 * them masked inside quoted strings. Mailbox names chosen by the sender end up
 * in both.
 */
export function cleanAuthResults(authResults: string): string {
  return cleanHeaderValue(authResults, (text) =>
    text.replace(/[;=\s]/g, '_'),
  ).replace(/\s*=\s*/g, '=')
}
