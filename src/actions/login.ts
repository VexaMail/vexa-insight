'use server'

import { recordAuditEvent } from '@/services/audit'
import {
  createSession,
  findUserByUsername,
  recordLoginFailure,
  verifyPassword,
} from '@/services/auth'
import { maskUnknownUsername, requestClientMeta } from '@/utils/auth'
import { checkRateLimit, getRateLimitKeyFromHeaders } from '@/utils/rateLimit'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import type { ActionState } from './ActionState'
import { LOGIN_LIMIT } from './loginLimit'
import { LOGIN_USER_LIMIT } from './loginUserLimit'
import { loginUserRateLimitKey } from './loginUserRateLimitKey'
import { LOGIN_WINDOW_MS } from './loginWindowMs'
import { readCredentials } from './readCredentials'

export async function loginAction(
  state: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const reqHeaders = await headers()
  const key = `login:${getRateLimitKeyFromHeaders(reqHeaders)}`
  if (!checkRateLimit(key, LOGIN_LIMIT, LOGIN_WINDOW_MS)) {
    return { error: 'Too many login attempts. Try again in a minute.' }
  }

  const credentials = readCredentials(formData)
  if (!credentials) {
    return { error: 'Username and password are required' }
  }
  const { username, password } = credentials

  const userKey = loginUserRateLimitKey(username)
  if (!checkRateLimit(userKey, LOGIN_USER_LIMIT, LOGIN_WINDOW_MS)) {
    return { error: 'Too many login attempts. Try again in a minute.' }
  }

  const existingUser = findUserByUsername(username)
  const meta = requestClientMeta(reqHeaders)
  const validPassword = verifyPassword(
    password,
    existingUser?.passwordHash ?? '',
  )

  if (!existingUser) {
    await recordLoginFailure({
      ...meta,
      actorEmail: maskUnknownUsername(username),
      reason: 'unknown_user',
    })
    return { error: 'Invalid username or password' }
  }

  if (!validPassword) {
    await recordLoginFailure({
      ...meta,
      actorId: existingUser.id,
      actorEmail: existingUser.username,
      reason: 'bad_password',
    })
    return { error: 'Invalid username or password' }
  }

  await createSession(existingUser.id)
  await recordAuditEvent({
    action: 'auth.login.success',
    actorId: existingUser.id,
    actorEmail: existingUser.username,
    ...meta,
  })

  redirect('/')
}
