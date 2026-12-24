import { Button } from '@/components/ui'
import { AccountField } from './AccountField'
import { RecoveryCodes } from './RecoveryCodes'
import type { TwoFactorStepProps } from './TwoFactorStepProps'

/** On: the new recovery codes, and the way to turn it off. */
export function TwoFactorOff({ state, action, isPending }: TwoFactorStepProps) {
  return (
    <div className="space-y-6">
      {state.recoveryCodes ? (
        <RecoveryCodes codes={state.recoveryCodes} />
      ) : (
        <p className="text-muted-foreground text-sm">
          On. Signing in with your password asks for a code.
        </p>
      )}
      <form action={action} className="space-y-4">
        <input type="hidden" name="step" value="off" />
        <AccountField
          id="two-factor-off-password"
          name="password"
          label="Current password"
          type="password"
          autoComplete="current-password"
        />
        <AccountField
          id="two-factor-off-code"
          name="code"
          label="Code from the app, or a recovery code"
          autoComplete="one-time-code"
        />
        <Button
          type="submit"
          variant="outline"
          className="h-10"
          disabled={isPending}
        >
          Turn off
        </Button>
      </form>
    </div>
  )
}
