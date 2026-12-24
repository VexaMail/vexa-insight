/**
 * Firings kept per alert rule; older ones are deleted. Rules are checked once a
 * day and look back 90 days at most, so a rule never loses the record of
 * an address that still counts as new or a domain it fired for in its window.
 */
export const ALERT_FIRING_HISTORY_LIMIT = 100
