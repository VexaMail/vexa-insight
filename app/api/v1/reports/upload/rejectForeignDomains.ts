import { getAllowedDomainNames } from '@/services/auth'
import { NextResponse } from 'next/server'

/**
 * A ready 403 when a caller restricted to some domains uploads a report about
 * any other, including one this instance does not know yet; null otherwise.
 */
export async function rejectForeignDomains(
  reportDomains: readonly string[],
): Promise<NextResponse | null> {
  const allowed = await getAllowedDomainNames()
  if (allowed === null) return null
  if (
    reportDomains.length > 0 &&
    reportDomains.every((name) => allowed.has(name.toLowerCase()))
  ) {
    return null
  }
  return NextResponse.json(
    {
      error: {
        code: 'FORBIDDEN',
        message: 'The report covers a domain you do not have access to',
      },
    },
    { status: 403 },
  )
}
