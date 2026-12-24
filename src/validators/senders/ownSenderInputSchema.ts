import { z } from 'zod'

/** Body of `POST /api/v1/admin/own-senders`; `PATCH` takes any subset. */
export const ownSenderInputSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(120),
  addresses: z
    .array(
      z.union([z.ipv4(), z.ipv6(), z.cidrv4(), z.cidrv6()], {
        error: (issue) =>
          `Not an IP address or CIDR range: ${String(issue.input).slice(0, 60)}`,
      }),
    )
    .min(1, 'Add at least one address')
    .max(100, 'At most 100 addresses per server'),
})
