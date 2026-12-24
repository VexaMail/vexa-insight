import type { PublicCheck, PublicPtrName } from '@/types/public-check'
import { isSameIp } from '@/utils/ips'
import { PUBLIC_PTR_OWNER_ADVICE } from './publicPtrOwnerAdvice'

/**
 * Whether one of the names leads back to the address. It is only "no" when
 * every name answered: one that failed, or was not tried, might have matched.
 */
export function judgePublicReverseDns(
  address: string,
  names: readonly PublicPtrName[],
  untried: number,
): Pick<PublicCheck, 'status' | 'summary' | 'recommendation'> {
  const confirmed = names.find((entry) =>
    entry.addresses?.some((candidate) => isSameIp(candidate, address)),
  )
  if (confirmed) {
    return {
      status: 'pass',
      summary: `${confirmed.name} resolves back to ${address}.`,
      recommendation:
        'Forward and reverse DNS agree, which large mailbox providers ask of the servers that send to them. It says who runs the address, not that its mail is authenticated or wanted.',
    }
  }
  if (names.length === 0) {
    return {
      status: 'attention',
      summary: `${address} has no PTR record.`,
      recommendation: `Large mailbox providers refuse or limit mail from addresses without one. ${PUBLIC_PTR_OWNER_ADVICE}`,
    }
  }
  if (untried > 0 || names.some((entry) => entry.addresses === null)) {
    return {
      status: 'unknown',
      summary: `Not every name of ${address} could be checked, and none of the others leads back to it.`,
      recommendation: 'Try again in a few minutes.',
    }
  }
  return {
    status: 'attention',
    summary: `${address} has a name, but it does not resolve back to the address.`,
    recommendation: `Receivers can treat such a name as unverified. ${PUBLIC_PTR_OWNER_ADVICE}`,
  }
}
