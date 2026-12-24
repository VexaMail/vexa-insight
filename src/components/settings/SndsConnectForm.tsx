import { Button } from '@/components/ui'
import { SETTINGS_CONTROL_CLASS_NAME } from '@/constants/settings'
import { runOnEnter } from '@/utils/settings'
import { Check } from 'lucide-react'
import type { SndsConnectFormProps } from './SndsConnectFormProps'
import { SndsSignInHint } from './SndsSignInHint'

/** Second step of connecting: paste the address the sign-in ended on. */
export function SndsConnectForm({
  authorizeUrl,
  redirectUrl,
  isBusy,
  onChange,
  onSubmit,
}: SndsConnectFormProps) {
  const canSubmit = !isBusy && redirectUrl.trim() !== ''
  return (
    <div className="flex flex-col gap-2">
      <SndsSignInHint authorizeUrl={authorizeUrl} />
      <label htmlFor="snds-redirect-url" className="text-sm font-medium">
        Address the sign-in ended on
      </label>
      <div className="flex gap-2">
        <input
          id="snds-redirect-url"
          type="text"
          autoComplete="off"
          placeholder="http://localhost/?code=..."
          className={SETTINGS_CONTROL_CLASS_NAME}
          value={redirectUrl}
          onChange={(e) => {
            onChange(e.target.value)
          }}
          onKeyDown={runOnEnter(() => {
            if (canSubmit) onSubmit()
          })}
        />
        <Button
          type="button"
          variant="secondary"
          className="h-10 shrink-0"
          disabled={!canSubmit}
          onClick={onSubmit}
        >
          <Check className="mr-2 h-4 w-4" />
          {isBusy ? 'Connecting...' : 'Finish'}
        </Button>
      </div>
    </div>
  )
}
