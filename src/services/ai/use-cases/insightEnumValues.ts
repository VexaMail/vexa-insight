/** The insight fields that take one of a fixed set of values. */
export const INSIGHT_ENUM_VALUES: Readonly<
  Partial<Record<string, readonly string[]>>
> = {
  severity: ['critical', 'high', 'medium', 'low', 'info'],
  tone: ['improvement', 'anomaly', 'informational'],
  evidenceStrength: ['high', 'medium', 'low'],
}
