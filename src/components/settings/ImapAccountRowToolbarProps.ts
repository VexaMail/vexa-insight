import type { ConnectionTestResult } from '@/types/settings'

export type ImapAccountRowToolbarProps = {
  accountId: number
  index: number
  /** False while the row holds edits: the test runs on the stored mailbox. */
  isSaved: boolean
  onRemove: (index: number) => void
  onTestConnection: (accountId: number) => Promise<ConnectionTestResult>
  removable: boolean
}
