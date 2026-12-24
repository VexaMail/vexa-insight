import { z } from 'zod'
import { optionalDateSchema } from './optionalDateSchema'

/**
 * Body of the AI diagnostics insights endpoint. The date range is optional and
 * is converted to Date objects by the route, so here it only has to be readable
 * as one; an empty string means no limit.
 */
export const diagnosticsInsightsRequestSchema = z.object({
  domainName: z.string().min(1),
  domainId: z.number().int().min(1),
  startDate: optionalDateSchema,
  endDate: optionalDateSchema,
})
