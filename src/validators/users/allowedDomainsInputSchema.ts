import { z } from 'zod'

/**
 * The domains an account is limited to; null means all of them.
 * An empty array is rejected rather than stored: `getAllowedDomainIds` reads it
 * as deny-all, which is almost never what an admin meant.
 */
export const allowedDomainsInputSchema = z
  .array(z.string())
  .min(1, {
    error: 'Specify at least one allowed domain, or send null for all domains',
  })
  .nullable()
