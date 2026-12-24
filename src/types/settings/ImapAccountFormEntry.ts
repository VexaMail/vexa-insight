import type { ImapAccountPublic } from './ImapAccountPublic'

export type ImapAccountFormEntry = {
  /** Names a row added in this form, which has no id of its own yet. */
  rowKey?: string
  passwordNew?: string
} & ImapAccountPublic
