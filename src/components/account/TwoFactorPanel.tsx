'use client'

import { IconTile, Panel } from '@/components/ui'
import { useTwoFactor } from '@/hooks/account'
import { ShieldCheck } from 'lucide-react'
import { TwoFactorConfirm } from './TwoFactorConfirm'
import { TwoFactorOff } from './TwoFactorOff'
import type { TwoFactorPanelProps } from './TwoFactorPanelProps'
import { TwoFactorStart } from './TwoFactorStart'

/** Sets up or turns off the second factor of the signed-in account. */
export function TwoFactorPanel({ initialStatus }: TwoFactorPanelProps) {
  const step = useTwoFactor(initialStatus)
  const { status, error } = step.state

  return (
    <Panel
      icon={
        <IconTile size="sm" tone="info">
          <ShieldCheck />
        </IconTile>
      }
      title="Two-factor authentication"
      description="For signing in with a password. A sign-in through your identity provider follows its own rules."
    >
      {error ? (
        <p role="alert" className="text-danger mb-4 text-sm">
          {error}
        </p>
      ) : null}
      {status === 'off' ? <TwoFactorStart {...step} /> : null}
      {status === 'setup' ? <TwoFactorConfirm {...step} /> : null}
      {status === 'on' ? <TwoFactorOff {...step} /> : null}
    </Panel>
  )
}
