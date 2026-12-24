import { Input } from '@/components/ui'
import {
  SETTINGS_INPUT_CLASS_NAME,
  SETTINGS_LABEL_CLASS_NAME,
} from '@/constants/settings'
import { useNumberDraft } from '@/hooks/settings'
import { imapAccountFieldId } from '@/utils/settings'
import type { ImapAccountCredentialFieldsProps } from './ImapAccountCredentialFieldsProps'

export function ImapAccountPortField({
  account,
  index,
  onUpdate,
}: Readonly<ImapAccountCredentialFieldsProps>) {
  const port = useNumberDraft({
    value: account.port,
    fallback: 993,
    onCommit: (value) => {
      onUpdate(index, { port: value })
    },
  })
  return (
    <div className="min-w-0">
      <label
        htmlFor={imapAccountFieldId(index, 'port')}
        className={SETTINGS_LABEL_CLASS_NAME}
      >
        Port
      </label>
      <Input
        id={imapAccountFieldId(index, 'port')}
        type="number"
        min={1}
        max={65535}
        {...port}
        placeholder="993"
        className={SETTINGS_INPUT_CLASS_NAME}
      />
    </div>
  )
}
