/**
 * Rows for one multi-row statement. SQLite takes 32,766 bound values in a
 * statement, and each column of each row is one of them.
 */
export const SQL_BATCH_ROWS = 1000
