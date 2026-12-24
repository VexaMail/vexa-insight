/** How the settings page names and explains one alert rule kind. */
export type AlertRuleKindDescription = {
  readonly label: string
  readonly line: string
  /** Percentage points or percent; null for a kind without a threshold. */
  readonly unit: string | null
}
