import { getDb, sourceReviews } from '@/lib/db'
import type { SourcePeriodRow, SourcePeriodTotals } from '@/types/dashboard'

/** Joins each source and domain with the operator's review of it, if any. */
export async function attachSourceReviews(
  rows: readonly SourcePeriodTotals[],
): Promise<SourcePeriodRow[]> {
  const reviews = await getDb()
    .select({
      ip: sourceReviews.ip,
      domainName: sourceReviews.domainName,
      verdict: sourceReviews.verdict,
      reviewedAt: sourceReviews.reviewedAt,
    })
    .from(sourceReviews)
  const byKey = new Map(reviews.map((r) => [`${r.ip} ${r.domainName}`, r]))
  return rows.map((row) => {
    const review = byKey.get(`${row.ip} ${row.domainName.toLowerCase()}`)
    return {
      ...row,
      verdict: review?.verdict ?? null,
      reviewedAt: review?.reviewedAt ?? null,
    }
  })
}
