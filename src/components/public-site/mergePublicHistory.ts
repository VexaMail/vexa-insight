import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'

/** Adds a scan, dropping a stored scan of the same domain, selector and time. */
export function mergePublicHistory(
  stored: PublicDomainReport[],
  report: PublicDomainReport,
): PublicDomainReport[] {
  return [
    report,
    ...stored.filter(
      (r) =>
        !(
          r.domain === report.domain &&
          r.selector === report.selector &&
          r.checkedAt === report.checkedAt
        ),
    ),
  ].sort((a, b) => b.checkedAt.localeCompare(a.checkedAt))
}
