import type { ActionState } from '@/actions/ActionState'
import type { RefObject } from 'react'

export type UseLoginFormReturn = {
  readonly state: ActionState
  readonly formAction: (formData: FormData) => void
  readonly isPending: boolean
  readonly username: string
  readonly setUsername: (value: string) => void
  readonly password: string
  readonly setPassword: (value: string) => void
  readonly codeRef: RefObject<HTMLInputElement | null>
}
