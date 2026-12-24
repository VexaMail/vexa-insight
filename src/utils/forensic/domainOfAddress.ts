import { cleanHeaderValue } from './cleanHeaderValue'

/**
 * The lower-cased domain of the first address in a header value such as
 * `Name <user@example.com>` or `user@example.com`; null when there is none. A
 * name that looks like an address does not count. The local part is dropped on
 * purpose: it identifies a person.
 */
export function domainOfAddress(value: string | null): string | null {
  if (value === null) return null
  for (const mailbox of cleanHeaderValue(value, () => '').split(',')) {
    const address = /<([^<>]*)>/.exec(mailbox)?.[1] ?? mailbox
    const match = /@([a-z0-9.-]+\.[a-z]{2,})/i.exec(address)
    if (match?.[1]) return match[1].toLowerCase()
  }
  return null
}
