/**
 * How long a run may go without a heartbeat, which it writes every 15 seconds,
 * before its process counts as dead.
 */
export const STUCK_TIMEOUT_MS = 2 * 60 * 1000
