/** What one DKIM selector publishes, as the report shows it. */
export type PublicDkimKey = {
  selector: string
  verdict: 'usable' | 'short' | 'revoked' | 'invalid'
  /** The algorithm and size, or why the key cannot be used. */
  detail: string
}
