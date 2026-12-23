/** Whether SQLite refused a duplicate, thrown directly or as a query cause. */
export function isUniqueViolation(err: unknown): boolean {
  if (!(err instanceof Error)) return false
  return err.message.includes('UNIQUE') || isUniqueViolation(err.cause)
}
