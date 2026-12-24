'use client'

import { twoFactorAction } from '@/actions'
import type { TwoFactorState, UseTwoFactorReturn } from '@/types/two-factor'
import { useActionState } from 'react'

export function useTwoFactor(
  initialStatus: TwoFactorState['status'],
): UseTwoFactorReturn {
  const [state, action, isPending] = useActionState<TwoFactorState, FormData>(
    twoFactorAction,
    { status: initialStatus },
  )
  return { state, action, isPending }
}
