import { z } from 'zod'

/**
 * `search`, `sort` and `dir` of the reports list. Lenient like the other list
 * filters: an unknown sort key keeps the default order.
 */
export const reportsListQuerySchema = z.object({
  search: z.string().trim().optional(),
  sort: z
    .enum(['reportId', 'orgName', 'beginDate'])
    .optional()
    .catch(undefined),
  dir: z.enum(['asc', 'desc']).optional().catch(undefined),
})
