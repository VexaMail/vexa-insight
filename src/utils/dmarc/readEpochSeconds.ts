/**
 * An epoch timestamp in whole seconds. NaN when the text is anything else, so
 * an ISO date is not read as the epoch second of its year.
 */
export function readEpochSeconds(value: unknown): number {
  if (typeof value !== 'string' || !/^\d+(?:\.\d+)?$/.test(value)) return NaN
  return Math.floor(Number(value))
}
