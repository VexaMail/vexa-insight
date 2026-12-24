/**
 * Firings kept per alert rule; older ones are deleted. Rules are checked once a
 * day and look back 90 days at most, so a new-source rule never loses the
 * record of an address that still counts as new.
 */
export const ALERT_FIRING_HISTORY_LIMIT = 100
