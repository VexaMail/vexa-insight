/** ISO date and time (UTC) of a Unix timestamp in seconds. */
export function toIsoTimeFromUnixSeconds(
  seconds: number | null,
): string | null {
  return seconds === null ? null : new Date(seconds * 1000).toISOString()
}
