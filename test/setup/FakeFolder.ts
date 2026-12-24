import type { FakeMail } from './FakeMail'

/** One mailbox of the fake IMAP server. */
export type FakeFolder = {
  mails: FakeMail[]
  uidValidity?: bigint
  flags?: string[]
  specialUse?: string
  /** Thrown when the folder is opened. */
  openError?: Error
  /** Thrown when the envelopes of the folder are fetched. */
  fetchError?: Error
  /** The server answers its searches with an error, which imapflow hides. */
  searchFails?: boolean
}
