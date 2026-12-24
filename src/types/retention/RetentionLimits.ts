import type { RetentionSettings } from './RetentionSettings'

/** What a prune needs from the settings row. */
export type RetentionLimits = RetentionSettings & {
  /** Processed mail is remembered at least this long. */
  ingestionDaysBack: number
}
