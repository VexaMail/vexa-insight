import type { ConnectionTestResult } from '@/types/settings'
import type { ImapAccountFormEntry } from '../../types/settings/ImapAccountFormEntry'

export type ImapAccountsSectionProps = {
  accounts: ImapAccountFormEntry[]
  /** The mailboxes as last saved. */
  savedAccounts: readonly ImapAccountFormEntry[]
  apiKey: string
  onUpdate: (index: number, updates: Partial<ImapAccountFormEntry>) => void
  onAdd: () => void
  onRemove: (index: number) => void
  onTestConnection: (accountId: number) => Promise<ConnectionTestResult>
}
