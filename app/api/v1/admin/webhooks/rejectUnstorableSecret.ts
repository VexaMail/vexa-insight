import { resolveSecretKey } from '@/services/settings-store'
import { NextResponse } from 'next/server'

/** Refuses a signing secret on an instance with no key to encrypt it with. */
export function rejectUnstorableSecret(
  secret: string | null | undefined,
): NextResponse | null {
  if (!secret || resolveSecretKey()) return null
  return NextResponse.json(
    {
      error: {
        code: 'SECRET_KEY_MISSING',
        message:
          'Set SECRET_KEY in the environment before storing a signing secret.',
      },
    },
    { status: 409 },
  )
}
