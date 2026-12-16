/** Sender evaluations per caller per minute; each can send up to about a hundred DNS queries. */
export const SPF_EVALUATION_RATE_LIMIT = {
  limit: 30,
  windowMs: 60_000,
} as const
