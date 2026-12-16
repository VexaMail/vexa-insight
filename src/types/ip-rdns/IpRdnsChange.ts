import type { FcrdnsStatus } from './FcrdnsStatus'

/** A completed reverse DNS check that differed from the one before it. */
export type IpRdnsChange = {
  readonly previousHostname: string | null
  readonly hostname: string | null
  readonly previousFcrdnsStatus: FcrdnsStatus | null
  readonly fcrdnsStatus: FcrdnsStatus
  /** Unix seconds. */
  readonly observedAt: number
}
