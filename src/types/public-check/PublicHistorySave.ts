import type { PublicDomainReport } from './PublicDomainReport'
import type { PublicHistoryStatus } from './PublicHistoryStatus'

export type PublicHistorySave = {
  entries: PublicDomainReport[]
  status: PublicHistoryStatus
}
