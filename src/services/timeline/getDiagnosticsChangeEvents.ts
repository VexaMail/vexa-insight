import { diagnosticsChanges, domains, getDb } from '@/lib/db'
import type { TimelineEvent } from '@/types/timeline'
import { diagnosticsChangeToTimelineEvent } from '@/utils/timeline'
import { and, eq, gte } from 'drizzle-orm'

/** The checks of a domain that came out better or worse since `since`. */
export async function getDiagnosticsChangeEvents(
  domainName: string,
  since: number,
): Promise<TimelineEvent[]> {
  const rows = await getDb()
    .select({ change: diagnosticsChanges })
    .from(diagnosticsChanges)
    .innerJoin(domains, eq(diagnosticsChanges.domainId, domains.id))
    .where(
      and(
        eq(domains.name, domainName),
        gte(diagnosticsChanges.checkedAt, since),
      ),
    )
  return rows.map(({ change }) =>
    diagnosticsChangeToTimelineEvent(change, domainName),
  )
}
