/** Live DNS checks per caller per minute; the diagnostics index sends one batch at a time. */
export const DNS_REFRESH_RATE_LIMIT = { limit: 60, windowMs: 60_000 } as const
