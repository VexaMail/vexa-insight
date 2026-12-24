import type { ImapAccountInstall } from './ImapAccountInstall'

export type ParsedAccountsList =
  { accounts: ImapAccountInstall[] } | { error: string }
