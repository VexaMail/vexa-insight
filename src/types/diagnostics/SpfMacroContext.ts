import type { SpfEvaluationIdentity } from './SpfEvaluationIdentity'

/** What SPF macros expand from. */
export type SpfMacroContext = {
  readonly identity: SpfEvaluationIdentity
  /** The domain of the record being evaluated, `%{d}`. */
  readonly domain: string
  /** The validated name of the client, `%{p}`. */
  readonly validatedName: string
}
