import { UNKNOWN_DOMAIN_WAIT_MS } from '@/constants/ingest'

/**
 * Whether the message named by `key`, about a domain that is not monitored,
 * should stay in the mailbox so that a later poll reads it again. It does for
 * two days since this process first saw it; then the domain counts as one that
 * nobody monitors here.
 */
export const shouldWaitForDomain = (() => {
  const firstSeen = new Map<string, number>()

  return function shouldWaitForDomain(key: string, now: Date): boolean {
    const since = firstSeen.get(key) ?? now.getTime()
    if (now.getTime() - since > UNKNOWN_DOMAIN_WAIT_MS) {
      firstSeen.delete(key)
      return false
    }
    firstSeen.set(key, since)
    return true
  }
})()
