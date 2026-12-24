import type { ConnectionTestResult } from '@/types/settings'

export type ImapConnectionTestNoteProps = {
  readonly isSaved: boolean
  readonly result: ConnectionTestResult | null
}
