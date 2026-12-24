import { recordLoginFailure } from '@/services/auth'
import type { AccountIdentity, RequestClientMeta } from '@/types/auth'
import { maskUnknownUsername } from '@/utils/auth'

/** Audits an attempt with an unknown username or a wrong password. */
export async function recordBadCredentials(
  username: string,
  user: AccountIdentity | undefined,
  meta: RequestClientMeta,
): Promise<void> {
  await recordLoginFailure(
    user
      ? {
          ...meta,
          actorId: user.id,
          actorEmail: user.username,
          reason: 'bad_password',
        }
      : {
          ...meta,
          actorEmail: maskUnknownUsername(username),
          reason: 'unknown_user',
        },
  )
}
