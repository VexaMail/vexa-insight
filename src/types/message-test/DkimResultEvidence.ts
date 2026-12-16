/** One DKIM verdict the trusted receiver recorded for a signature. */
export type DkimResultEvidence = {
  domain: string | null
  selector: string | null
  result: string
}
