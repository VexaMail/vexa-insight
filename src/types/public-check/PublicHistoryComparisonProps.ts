import type { PublicDomainReport } from './PublicDomainReport'
import type { PublicHistorySelectProps } from './PublicHistorySelectProps'

export type PublicHistoryComparisonProps = PublicHistorySelectProps & {
  report: PublicDomainReport
}
