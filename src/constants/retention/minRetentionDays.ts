/**
 * Shortest retention a setting accepts. The domain timeline looks back 90
 * days, reporter coverage 60 and enforcement 30, so less would starve them.
 */
export const MIN_RETENTION_DAYS = 90
