import type { ComplianceMatch } from './ComplianceMatch'
import type { NewSourceMatch } from './NewSourceMatch'

/** What a rule fired for; only a new source carries an `ip`. */
export type AlertMatch = ComplianceMatch | NewSourceMatch
