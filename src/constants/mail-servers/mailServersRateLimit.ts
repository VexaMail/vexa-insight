/** Mail server tests per caller per minute; each opens up to five connections. */
export const MAIL_SERVERS_RATE_LIMIT = { limit: 6, windowMs: 60_000 } as const
