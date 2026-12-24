import { recordLoginFailure } from '@/services/auth'
import { checkSecondFactor } from '@/services/two-factor'
import type { AccountIdentity, RequestClientMeta } from '@/types/auth'
import type { ActionState } from './ActionState'
import { SECOND_FACTOR_ERRORS } from './secondFactorErrors'

/** The answer while the second factor is not right; undefined when it is. */
export async function refuseSecondFactor(
  user: AccountIdentity,
  code: string,
  meta: RequestClientMeta,
): Promise<ActionState> {
  const result = checkSecondFactor(user.id, code)
  if (result === 'ok') return undefined
  if (result === 'wrong') {
    await recordLoginFailure({
      ...meta,
      actorId: user.id,
      actorEmail: user.username,
      reason: 'bad_code',
    })
  }
  return { error: SECOND_FACTOR_ERRORS[result], needsCode: true }
}
