import { domains, getDb, sourceReviews } from '@/lib/db'
import type { SourceVerdict } from '@/types/source-reviews'
import { eq, sql } from 'drizzle-orm'

/** The operator's verdict on each reviewed source of a domain, by IP. */
export async function getSourceVerdicts(
  domainId: number,
): Promise<Map<string, SourceVerdict>> {
  const rows = await getDb()
    .select({ ip: sourceReviews.ip, verdict: sourceReviews.verdict })
    .from(sourceReviews)
    .innerJoin(
      domains,
      eq(sourceReviews.domainName, sql`lower(${domains.name})`),
    )
    .where(eq(domains.id, domainId))
  return new Map(rows.map((row) => [row.ip, row.verdict]))
}
