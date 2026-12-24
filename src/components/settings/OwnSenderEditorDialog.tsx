import { Input } from '@/components/ui'
import {
  SETTINGS_INPUT_CLASS_NAME,
  SETTINGS_LABEL_CLASS_NAME,
} from '@/constants/settings'
import { EditorDialogShell } from './EditorDialogShell'
import { OwnSenderAddressesField } from './OwnSenderAddressesField'
import type { OwnSenderEditorDialogProps } from './OwnSenderEditorDialogProps'

/** Adds or edits one of the operator's own servers. */
export function OwnSenderEditorDialog({
  editor,
}: Readonly<OwnSenderEditorDialogProps>) {
  return (
    <EditorDialogShell
      open={editor.open}
      title={editor.editingId === null ? 'Add server' : 'Edit server'}
      description="Everyone who can see one of these addresses in a report sees this name."
      error={editor.error}
      saving={editor.saving}
      onClose={editor.close}
      onSubmit={() => {
        void editor.submit()
      }}
    >
      <div>
        <label htmlFor="own-sender-name" className={SETTINGS_LABEL_CLASS_NAME}>
          Name
        </label>
        <Input
          id="own-sender-name"
          required
          maxLength={120}
          value={editor.form.name}
          placeholder="Main mail server"
          className={SETTINGS_INPUT_CLASS_NAME}
          onChange={(e) => {
            editor.setForm((prev) => ({ ...prev, name: e.target.value }))
          }}
        />
      </div>
      <OwnSenderAddressesField editor={editor} />
    </EditorDialogShell>
  )
}
