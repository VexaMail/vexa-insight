import type {
  SpfEvaluationScope,
  SpfEvaluationState,
} from '@/types/diagnostics'
import { isSpfRecord } from '@/utils/spf'
import { queryCountedSpfDns } from './queryCountedSpfDns'
import { querySpfDns } from './querySpfDns'
import { requireSpfDnsRecords } from './requireSpfDnsRecords'
import { SpfAbort } from './SpfAbort'

/**
 * The single SPF record of a domain, or null when it publishes none (RFC 7208
 * 4.4-4.5). Two records are a permerror; a failed lookup is a temperror. The
 * sender domain's own query is not a term's, so only the ones that `include`
 * and `redirect` make can count as void.
 */
export async function fetchSpfRecord(
  { domain, depth }: SpfEvaluationScope,
  state: SpfEvaluationState,
): Promise<string | null> {
  const answers =
    depth === 0
      ? requireSpfDnsRecords(
          await querySpfDns<string[]>(domain, 'TXT', state),
          domain,
        )
      : await queryCountedSpfDns<string[]>(domain, 'TXT', state)
  const records = answers.map((chunks) => chunks.join('')).filter(isSpfRecord)
  if (records.length > 1) {
    throw new SpfAbort(
      'permerror',
      `${domain} publishes more than one SPF record`,
    )
  }
  return records[0] ?? null
}
