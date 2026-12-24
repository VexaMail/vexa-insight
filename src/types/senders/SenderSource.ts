/** What is known about a source when it is given a name. */
export type SenderSource = {
  readonly ip: string
  readonly hostname?: string | null
  readonly dkimDomains?: readonly string[]
}
