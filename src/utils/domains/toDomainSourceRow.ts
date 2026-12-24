import type { DomainSourceRow, SourceAuthCounts } from '@/types/domains'
import type { DomainSource } from '@/types/reports'
import type { SourceVerdict } from '@/types/source-reviews'
import { classifyFailingTraffic } from '@/utils/enforcement'

/** A source with its auth counts and the readiness check's reading of it. */
export function toDomainSourceRow(
  source: DomainSource,
  auth: SourceAuthCounts | undefined,
  verdict: SourceVerdict | null,
): DomainSourceRow {
  const messages = auth?.messages ?? source.count
  const passing = auth?.dmarcPass ?? messages
  return {
    ...source,
    auth: auth ?? null,
    verdict,
    failing: messages - passing,
    kind: classifyFailingTraffic({
      sourceIp: source.sourceIp,
      hostname: source.hostname ?? null,
      sender: source.sender ?? null,
      verdict,
      messages,
      passingMessages: passing,
    }),
  }
}
