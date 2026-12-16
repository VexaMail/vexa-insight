import type { FcrdnsStatus } from './FcrdnsStatus'

/** The PTR name and FCrDNS outcome of one completed reverse DNS check. */
export type RdnsCheckState = {
  readonly hostname: string | null
  readonly fcrdnsStatus: FcrdnsStatus
}
