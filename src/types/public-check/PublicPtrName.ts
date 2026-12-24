/** One PTR name and the addresses it resolves to; null when DNS failed. */
export type PublicPtrName = {
  readonly name: string
  readonly addresses: readonly string[] | null
}
