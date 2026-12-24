import type { OwnSender } from '@/types/senders'
import type { EditorDialogState, OwnSenderFormState } from '@/types/settings'

export type OwnSenderEditorDialogProps = {
  readonly editor: EditorDialogState<OwnSenderFormState, OwnSender>
}
