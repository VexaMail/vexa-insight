import type { SpfDnsAnswer, SpfEvaluationState } from '@/types/diagnostics'
import { assertSpfQueryAllowed } from './assertSpfQueryAllowed'
import { isSpfVoidDnsError } from './isSpfVoidDnsError'
import { resolveBeforeDeadline } from './resolveBeforeDeadline'
import { SpfAbort } from './SpfAbort'
import { spfDnsErrorCode } from './spfDnsErrorCode'

/** One DNS query, classified as records, a void answer or a failure. */
export async function querySpfDns<T>(
  name: string,
  rrtype: 'A' | 'AAAA' | 'MX' | 'PTR' | 'TXT',
  state: SpfEvaluationState,
): Promise<SpfDnsAnswer<T>> {
  assertSpfQueryAllowed(name, rrtype, state)
  try {
    const records = (await resolveBeforeDeadline(
      state.resolver.resolve(name, rrtype),
      state.deadline,
    )) as T[]
    return records.length > 0 ? { status: 'ok', records } : { status: 'void' }
  } catch (error) {
    if (error instanceof SpfAbort) throw error
    if (isSpfVoidDnsError(error)) return { status: 'void' }
    return { status: 'error', code: spfDnsErrorCode(error) }
  }
}
