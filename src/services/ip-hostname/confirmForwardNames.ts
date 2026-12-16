import { isSameIp } from '@/utils/ips'
import type { ForwardConfirmation } from './ForwardConfirmation'
import { MAX_FORWARD_CONFIRMED_NAMES } from './maxForwardConfirmedNames'
import { resolveForwardAddresses } from './resolveForwardAddresses'

/**
 * Checks whether any PTR name resolves back to the address. A mismatch is
 * reported only when every name answered; if one failed or was not tried and
 * none matched, the result is a failure, because that name might have matched.
 * Only the first names are tried, within `timeoutMs` in total, so a hostile
 * reverse zone cannot stretch the check.
 */
export async function confirmForwardNames(
  ip: string,
  names: readonly string[],
  timeoutMs: number,
): Promise<ForwardConfirmation> {
  const deadline = Date.now() + timeoutMs
  let failure =
    names.length > MAX_FORWARD_CONFIRMED_NAMES
      ? `None of the first ${String(MAX_FORWARD_CONFIRMED_NAMES)} of ${String(names.length)} PTR names matched`
      : null
  for (const name of names.slice(0, MAX_FORWARD_CONFIRMED_NAMES)) {
    const remaining = deadline - Date.now()
    if (remaining <= 0) {
      failure = 'Timeout confirming the PTR names'
      break
    }
    try {
      const addresses = await resolveForwardAddresses(name, ip, remaining)
      if (addresses.some((address) => isSameIp(address, ip))) {
        return { status: 'confirmed', confirmedName: name }
      }
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : String(error)
      failure = `Forward lookup of ${name} failed: ${reason}`
    }
  }
  return failure === null
    ? { status: 'mismatch' }
    : { status: 'failed', error: failure }
}
