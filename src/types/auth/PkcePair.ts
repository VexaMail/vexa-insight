/** A PKCE verifier and its S256 challenge (RFC 7636). */
export type PkcePair = {
  readonly verifier: string
  readonly challenge: string
}
