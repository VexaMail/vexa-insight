/**
 * `PRAGMA user_version` of a database whose file holds no old copy of a secret.
 * Zero, the value of every database until now, means a rewrite is due.
 */
export const DATABASE_REWRITE_DONE = 1
