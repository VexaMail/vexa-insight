/**
 * Midnight UTC of the first day in a window of `days` calendar days that ends
 * today, so the window holds whole days and exactly that many of them.
 */
export function ingestWindowStart(days: number, now: Date): Date {
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() - days + 1,
    ),
  )
}
