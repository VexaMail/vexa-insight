'use client'

import type { ActionState } from '@/actions/ActionState'
import { loginAction } from '@/actions/login'
import type { UseLoginFormReturn } from '@/types/login'
import { useActionState, useEffect, useRef, useState } from 'react'

/**
 * The sign-in form. The name and the password are held here because React
 * empties the form after each attempt and the code is sent along with them.
 */
export function useLoginForm(): UseLoginFormReturn {
  const [state, formAction, isPending] = useActionState<ActionState, FormData>(
    loginAction,
    undefined,
  )
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const codeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (state?.needsCode) codeRef.current?.focus()
  }, [state])

  return {
    state,
    formAction,
    isPending,
    username,
    setUsername,
    password,
    setPassword,
    codeRef,
  }
}
