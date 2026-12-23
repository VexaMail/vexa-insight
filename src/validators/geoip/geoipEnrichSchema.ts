import { isIP } from 'node:net'
import { z } from 'zod'

/** Body of the GeoIP enrichment endpoint: one IPv4 or IPv6 address. */
export const geoipEnrichSchema = z.object(
  {
    ip: z
      .string({ error: 'ip must be a valid string' })
      .trim()
      .refine((value) => isIP(value) !== 0, {
        error: 'ip must be a valid IP address',
      }),
  },
  { error: 'ip must be a valid string' },
)
