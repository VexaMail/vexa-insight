import { Button } from '@/components/ui'
import { useConnectionTest } from '@/hooks/settings'
import { Trash2 } from 'lucide-react'
import type { ImapAccountRowToolbarProps } from './ImapAccountRowToolbarProps'
import { ImapConnectionTestNote } from './ImapConnectionTestNote'

export function ImapAccountRowToolbar({
  accountId,
  index,
  isSaved,
  onRemove,
  onTestConnection,
  removable,
}: Readonly<ImapAccountRowToolbarProps>) {
  const test = useConnectionTest(async () => onTestConnection(accountId))
  return (
    <div className="flex items-center justify-end gap-2">
      <ImapConnectionTestNote isSaved={isSaved} result={test.result} />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-primary h-7 text-xs"
        disabled={!isSaved || test.isTesting}
        onClick={() => void test.run()}
      >
        {test.isTesting ? 'Testing…' : 'Test Connection'}
      </Button>
      {removable ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-danger hover:text-danger h-7 w-7"
          aria-label="Remove account"
          onClick={() => {
            onRemove(index)
          }}
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      ) : null}
    </div>
  )
}
