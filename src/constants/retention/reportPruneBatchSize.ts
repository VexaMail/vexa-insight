/**
 * Reports deleted per transaction. SQLite calls are synchronous, so the prune
 * yields between batches to let the server answer requests.
 */
export const REPORT_PRUNE_BATCH_SIZE = 100
