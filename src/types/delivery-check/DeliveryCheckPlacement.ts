/**
 * Where the message landed. `unobservable` when the mailbox does not expose a
 * folder role; placement is never assumed to be the inbox.
 */
export type DeliveryCheckPlacement =
  'inbox' | 'spam' | 'otherFolder' | 'unobservable' | 'notReached'
