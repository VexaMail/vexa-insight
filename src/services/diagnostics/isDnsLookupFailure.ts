import { DNS_MISSING_CODES } from './dnsMissingCodes'

/**
 * True when a lookup got no usable answer (a timeout, SERVFAIL or a refused
 * query), as opposed to the answer that the name or record does not exist.
 */
export function isDnsLookupFailure(err: unknown): boolean {
  return !(
    err instanceof Error &&
    DNS_MISSING_CODES.includes((err as NodeJS.ErrnoException).code)
  )
}
