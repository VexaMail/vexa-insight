export type OptionalDmarcTagRule = {
  readonly pattern: RegExp
  /** The value receivers use when the published one is not valid. */
  readonly fallback: string
}
