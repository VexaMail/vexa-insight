import { z } from 'zod'

/** Body of `POST /api/v1/domains/{id}/dns/spf-evaluation`: the identity to check. */
export const spfEvaluationInputSchema = z.object({
  ip: z.union([z.ipv4(), z.ipv6()], {
    error: 'Enter the IPv4 or IPv6 address the message was sent from',
  }),
  sender: z
    .string()
    .trim()
    .max(254)
    .regex(/^[^\s@]{0,64}@[^\s@]+$/, 'Enter the sender as local@domain')
    .optional(),
  helo: z
    .string()
    .trim()
    .max(253)
    .regex(/^\S+$/, 'Enter the HELO name without spaces')
    .optional(),
})
