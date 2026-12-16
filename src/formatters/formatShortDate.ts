/** `2026-11-03` as `Nov 3`; anything that is not an ISO day is returned unchanged. */
export function formatShortDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const date = new Date(`${iso}T00:00:00Z`)
  // Date rolls 2026-02-30 over to March, so the day must survive the round trip.
  if (Number.isNaN(date.getTime()) || !date.toISOString().startsWith(iso))
    return iso
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
