import type { SpfQualifier } from './SpfQualifier'

/** One term of an SPF record split into its parts, before any validation. */
export type SpfTermParts = {
  readonly raw: string
  readonly qualifier: SpfQualifier
  /** Lowercase mechanism or modifier name; empty when the term has none. */
  readonly name: string
  /** What follows the name, with its separator: `:host/24`, `=host` or nothing. */
  readonly rest: string
}
