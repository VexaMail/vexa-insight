import type { SpfMechanismTerm } from './SpfMechanismTerm'

/** A syntactically valid SPF record: its mechanisms and its redirect target. */
export type SpfParsedRecord = {
  readonly mechanisms: readonly SpfMechanismTerm[]
  readonly redirect: string | null
}
