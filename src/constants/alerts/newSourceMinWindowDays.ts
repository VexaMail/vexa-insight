/**
 * Shortest window of a new-source rule. A report ends up to a day before it
 * arrives and waits up to a day for the check, so in a shorter window most
 * addresses would stop being new before anyone looked.
 */
export const NEW_SOURCE_MIN_WINDOW_DAYS = 2
