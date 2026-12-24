import type { ReporterCoverage } from './ReporterCoverage'

/** A regular receiver that stopped reporting on one domain. */
export type ReporterSilence = {
  readonly domainId: number
  readonly domainName: string
  readonly coverage: ReporterCoverage
}
