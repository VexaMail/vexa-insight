import type { ImapAccountInstall } from './ImapAccountInstall'

export type ValidatedInstallSettings =
  | {
      imapAccounts: ImapAccountInstall[]
      ingestionIntervalMinutes?: number | undefined
      ingestionDaysBack: number
    }
  | { error: string }
