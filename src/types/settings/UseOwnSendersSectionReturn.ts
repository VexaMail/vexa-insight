import type { OwnSender } from '@/types/senders'
import type { AdminCollectionState } from './AdminCollectionState'
import type { EditorDialogState } from './EditorDialogState'
import type { OwnSenderFormState } from './OwnSenderFormState'
import type { RowActionsState } from './RowActionsState'

export type UseOwnSendersSectionReturn = {
  readonly collection: AdminCollectionState<OwnSender>
  readonly editor: EditorDialogState<OwnSenderFormState, OwnSender>
  readonly actions: RowActionsState
}
