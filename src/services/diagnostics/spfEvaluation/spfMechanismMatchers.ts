import type {
  SpfEvaluationScope,
  SpfEvaluationState,
  SpfMechanismName,
  SpfMechanismTerm,
} from '@/types/diagnostics'
import { matchSpfA } from './matchSpfA'
import { matchSpfAll } from './matchSpfAll'
import { matchSpfExists } from './matchSpfExists'
import { matchSpfInclude } from './matchSpfInclude'
import { matchSpfIp } from './matchSpfIp'
import { matchSpfMx } from './matchSpfMx'
import { matchSpfPtr } from './matchSpfPtr'

/** How each mechanism decides whether the client matches. */
export const SPF_MECHANISM_MATCHERS: Readonly<
  Record<
    SpfMechanismName,
    (
      term: SpfMechanismTerm,
      scope: SpfEvaluationScope,
      state: SpfEvaluationState,
    ) => Promise<boolean>
  >
> = {
  all: matchSpfAll,
  include: matchSpfInclude,
  a: matchSpfA,
  mx: matchSpfMx,
  ptr: matchSpfPtr,
  ip4: matchSpfIp,
  ip6: matchSpfIp,
  exists: matchSpfExists,
}
