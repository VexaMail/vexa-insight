/**
 * The identifiers of one DKIM-Signature header as the sender wrote it. A
 * signature being present says nothing about whether it verified: that comes
 * only from the trusted receiver's Authentication-Results.
 */
export type DkimSignatureEvidence = {
  domain: string | null
  selector: string | null
  algorithm: string | null
}
