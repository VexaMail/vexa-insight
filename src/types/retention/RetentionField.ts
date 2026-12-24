import type { RetentionSettings } from './RetentionSettings'

/** One retention setting as the settings page shows it. */
export type RetentionField = {
  readonly key: keyof RetentionSettings
  readonly label: string
  readonly help: string
}
