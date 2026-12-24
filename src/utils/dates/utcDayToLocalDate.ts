/**
 * Local midnight of the calendar day a date has in UTC. The URL's picked days
 * are parsed as UTC midnights, while the date picker and date-fns read local
 * time: without this, 1 October becomes 30 September west of UTC.
 */
export function utcDayToLocalDate(date: Date): Date {
  return new Date(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}
