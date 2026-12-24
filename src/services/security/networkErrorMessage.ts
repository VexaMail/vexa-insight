/**
 * What went wrong with a request that never got an answer. `fetch` only says
 * "fetch failed"; the reason, such as a refused connection, is in its cause.
 */
export function networkErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return 'Network error'
  const { cause } = err
  if (!(cause instanceof Error)) return err.message
  // Several failed addresses give an AggregateError, which has only a code.
  const reason = cause.message || (cause as NodeJS.ErrnoException).code
  return reason ? `${err.message}: ${reason}` : err.message
}
