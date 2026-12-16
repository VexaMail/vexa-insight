import type { DkimResultEvidence } from './DkimResultEvidence'
import type { DkimSignatureEvidence } from './DkimSignatureEvidence'

/**
 * What one received test message shows about the sender's authentication,
 * read from its header section. Verdicts come only from Authentication-Results
 * added by the trusted receiver; values written by any other host are counted
 * in `untrustedAuthResultCount` and otherwise ignored. Addresses are reduced
 * to domains. This is authentication evidence, never an inbox-placement claim.
 */
export type MessageAuthEvidence = {
  trustedReceiver: string
  sourceIp: string | null
  headerFromDomain: string | null
  headerFromCount: number
  spf: {
    result: string | null
    domain: string | null
    aligned: boolean
  }
  dkim: {
    signatures: DkimSignatureEvidence[]
    results: DkimResultEvidence[]
    aligned: boolean
  }
  dmarcResult: string | null
  untrustedAuthResultCount: number
}
