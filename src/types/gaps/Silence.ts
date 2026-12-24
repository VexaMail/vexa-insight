/** One silence: a domain's, or that of one receiver for it. */
export type Silence = {
  readonly domainName: string
  readonly orgName?: string
  /** The report before it, in the unit its check compares. */
  readonly lastReport: number
}
