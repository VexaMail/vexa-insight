import { resolveSecretKey } from '@/services/settings-store'
import { NextResponse } from 'next/server'

/** Refuses a license key on an instance with no key to encrypt it with. */
export function rejectUnstorableLicenseKey(
  licenseKey: string,
): NextResponse | null {
  if (!licenseKey.trim() || resolveSecretKey()) return null
  return NextResponse.json(
    {
      error: {
        code: 'SECRET_KEY_MISSING',
        message:
          'Set SECRET_KEY in the environment before storing a license key.',
      },
    },
    { status: 409 },
  )
}
