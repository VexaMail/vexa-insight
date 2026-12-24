import {
  buildInstallRequestBody,
  initialInstallState,
  validateInstallBody,
} from '@/utils/install'
import { expect, it } from 'vitest'

const admin = {
  adminEmail: 'admin@example.com',
  adminPassword: 'correct-horse-battery-staple',
}

it('refuses settings it would not store', () => {
  expect(validateInstallBody(admin, true).ok).toBe(true)
  for (const extra of [{ imapAccounts: [] }, { ingestionDaysBack: 7 }]) {
    expect(validateInstallBody({ ...admin, ...extra }, true)).toMatchObject({
      ok: false,
      message: expect.stringContaining('under Settings') as string,
    })
  }
})

it('gets no settings from the form that only asks for the administrator', () => {
  const state = { ...initialInstallState(), ...admin }
  const body = buildInstallRequestBody(state, [], true)
  expect(validateInstallBody(body, true).ok).toBe(true)
})
