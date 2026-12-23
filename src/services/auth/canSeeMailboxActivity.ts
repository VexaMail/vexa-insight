import { getAllowedDomainIds } from './domainAccess'

/**
 * Whether the caller may read mail subjects and mailbox errors. A mailbox
 * receives reports for every domain, so a caller restricted to some may not.
 */
export async function canSeeMailboxActivity(): Promise<boolean> {
  return (await getAllowedDomainIds()) === null
}
