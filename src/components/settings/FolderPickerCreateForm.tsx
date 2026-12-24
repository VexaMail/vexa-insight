import { Button, Input } from '@/components/ui'
import { SETTINGS_INPUT_CLASS_NAME } from '@/constants/settings'
import { runOnEnter } from '@/utils/settings'
import { FieldError } from './FieldError'
import type { FolderPickerCreateFormProps } from './FolderPickerCreateFormProps'

export function FolderPickerCreateForm({
  newFolderPath,
  creating,
  createError,
  onPathChange,
  onCreate,
  onCancel,
}: FolderPickerCreateFormProps) {
  const canCreate = !creating && newFolderPath.trim() !== ''
  return (
    <div className="min-w-0">
      <Input
        aria-label="New folder path"
        type="text"
        value={newFolderPath}
        onChange={(e) => {
          onPathChange(e.target.value)
        }}
        onKeyDown={runOnEnter(() => {
          if (canCreate) void onCreate()
        })}
        placeholder="e.g. Processed or INBOX/Processed"
        className={SETTINGS_INPUT_CLASS_NAME}
      />
      <FieldError message={createError} />
      <div className="flex gap-2">
        <Button
          type="button"
          size="sm"
          className="h-7 text-xs"
          onClick={() => void onCreate()}
          disabled={!canCreate}
        >
          {creating ? 'Creating…' : 'Create'}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="h-7 text-xs"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
