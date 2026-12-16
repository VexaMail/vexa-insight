import type { PublicDomainReport } from './PublicDomainReport'

export type PublicHistorySelectProps = {
  older: PublicDomainReport[]
  compared: PublicDomainReport
  onSelect: (checkedAt: string) => void
}
