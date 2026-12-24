import type { AuthResultClause } from './AuthResultClause'
import type { AuthResultsOrigin } from './AuthResultsOrigin'

/** One Authentication-Results field and who can have written it. */
export type AuthResultsField = {
  /** Place among the fields of its kind, from the top. */
  id: number
  origin: AuthResultsOrigin
  /** The server the field names; null when it names none. */
  server: string | null
  clauses: AuthResultClause[]
}
