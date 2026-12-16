import type { PublicDomainReport } from './PublicDomainReport'

export type PublicHistoryProps = {
  report: PublicDomainReport
  /** The older scan on screen, when there is one to compare with. */
  compared: PublicDomainReport | null
  count: number
  clear: () => void
}
