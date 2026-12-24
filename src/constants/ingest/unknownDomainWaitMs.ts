/**
 * How long a failure report waits in the mailbox for the first aggregate report
 * of its domain, which receivers send once a day.
 */
export const UNKNOWN_DOMAIN_WAIT_MS = 48 * 60 * 60 * 1000
