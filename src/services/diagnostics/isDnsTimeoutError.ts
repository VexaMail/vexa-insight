import { DNS_TIMEOUT_CODE } from './dnsTimeoutCode'

/** True when a lookup failed for want of an answer, not because the record is absent. */
export function isDnsTimeoutError(err: unknown): boolean {
  return (
    err instanceof Error &&
    (err as NodeJS.ErrnoException).code === DNS_TIMEOUT_CODE
  )
}
