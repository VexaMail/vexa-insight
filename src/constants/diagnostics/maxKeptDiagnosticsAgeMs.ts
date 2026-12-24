/**
 * How long a stored DNS run outlives later runs with failed lookups. Past it a
 * lookup that keeps failing is a broken zone, not resolver trouble, so the
 * incomplete run replaces the old score.
 */
export const maxKeptDiagnosticsAgeMs = 7 * 24 * 60 * 60 * 1000
