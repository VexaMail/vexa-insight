import { readSpfTerms } from '@/utils/spf'
import { hasSpfAllMechanism } from './hasSpfAllMechanism'
import { isSpfMechanismName } from './spfEvaluation/isSpfMechanismName'

/**
 * Whether a record names anyone who may send: a mechanism other than `all`, or
 * a `redirect=` that no `all` cancels.
 */
export function definesSpfSenders(record: string): boolean {
  return readSpfTerms(record).some(({ name }) =>
    name === 'redirect'
      ? !hasSpfAllMechanism(record)
      : name !== 'all' && isSpfMechanismName(name),
  )
}
