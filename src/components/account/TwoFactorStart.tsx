import { Button } from '@/components/ui'
import { AccountField } from './AccountField'
import type { TwoFactorStepProps } from './TwoFactorStepProps'

/** Off: the password starts the setup. */
export function TwoFactorStart({ action, isPending }: TwoFactorStepProps) {
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="step" value="start" />
      <p className="text-muted-foreground text-sm">
        Off. Signing in with your password also asks for a code from an
        authenticator app once this is on.
      </p>
      <AccountField
        id="two-factor-password"
        name="password"
        label="Current password"
        type="password"
        autoComplete="current-password"
      />
      <Button type="submit" className="h-10" disabled={isPending}>
        Set up
      </Button>
    </form>
  )
}
