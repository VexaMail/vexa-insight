import type { SpfDnsAnswer } from '@/types/diagnostics'
import { SpfAbort } from './SpfAbort'

/** The records of an answer, none for a void one; a DNS failure is a temperror. */
export function requireSpfDnsRecords<T>(
  answer: SpfDnsAnswer<T>,
  name: string,
): readonly T[] {
  if (answer.status === 'error') {
    throw new SpfAbort(
      'temperror',
      `DNS lookup of ${name} failed (${answer.code})`,
    )
  }
  return answer.status === 'ok' ? answer.records : []
}
