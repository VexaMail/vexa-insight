import type { OwnSender } from '@/types/senders'
import type { RowActionsState } from '@/types/settings'

export type OwnSenderRowProps = {
  readonly sender: OwnSender
  readonly actions: RowActionsState
  readonly onEdit: () => void
}
