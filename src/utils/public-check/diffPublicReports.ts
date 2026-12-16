import type { PublicDomainReport } from '../../types/public-check/PublicDomainReport'
import type { PublicReportChange } from '../../types/public-check/PublicReportChange'
import { diffPublicCheck } from './diffPublicCheck'

export function diffPublicReports(
  before: PublicDomainReport,
  after: PublicDomainReport,
): PublicReportChange[] {
  const names = new Set([...before.checks, ...after.checks].map((c) => c.name))
  return [...names].flatMap((name) => {
    const change = diffPublicCheck(
      name,
      before.checks.find((c) => c.name === name),
      after.checks.find((c) => c.name === name),
    )
    return change ? [change] : []
  })
}
