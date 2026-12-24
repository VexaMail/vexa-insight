/**
 * Shortest retention a setting accepts. The domain timeline looks back 90
 * days, reporter coverage 60 and enforcement 30, so less would starve them. A
 * compliance-drop rule needs twice its window; Settings warns when it is short.
 */
export const MIN_RETENTION_DAYS = 90
