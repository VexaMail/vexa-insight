import { Button } from '@/components/ui'
import { AccountField } from './AccountField'
import { TwoFactorQrCode } from './TwoFactorQrCode'
import type { TwoFactorStepProps } from './TwoFactorStepProps'

/** Half set up: the app gets the secret and proves it with a code. */
export function TwoFactorConfirm({
  state,
  action,
  isPending,
}: TwoFactorStepProps) {
  if (!state.setup) return null
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="step" value="confirm" />
      <p className="text-muted-foreground text-sm">
        Scan this with your authenticator app, or type the key into it. Then
        enter the code it shows.
      </p>
      <TwoFactorQrCode uri={state.setup.uri} />
      <p className="text-sm">
        Key:{' '}
        <code className="font-mono text-xs break-all">
          {state.setup.secret}
        </code>
      </p>
      <AccountField
        id="two-factor-code"
        name="code"
        label="Code from the app"
        autoComplete="one-time-code"
      />
      <Button type="submit" className="h-10" disabled={isPending}>
        Turn on
      </Button>
    </form>
  )
}
