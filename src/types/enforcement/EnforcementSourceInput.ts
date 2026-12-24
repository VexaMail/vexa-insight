import type { SenderIdentity } from '@/types/senders'
import type { SourceVerdict } from '@/types/source-reviews'

/** One source IP's volume for a domain, as the readiness check reads it. */
export type EnforcementSourceInput = {
  sourceIp: string
  hostname: string | null
  sender: SenderIdentity | null
  /** The operator's verdict on the source for this domain. */
  verdict: SourceVerdict | null
  messages: number
  passingMessages: number
}
