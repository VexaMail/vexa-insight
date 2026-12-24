import { z } from 'zod'

/**
 * Fields of an alert rule, without defaults: zod fills a default in even on a
 * partial schema, so an update built on one resets whatever it leaves out.
 */
export const alertRuleFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  kind: z.enum(['compliance_drop', 'compliance_below', 'new_source']),
  domainName: z.string().trim().toLowerCase().min(1).max(253).nullable(),
  threshold: z.number().gt(0).max(100),
  windowDays: z.number().int().min(1).max(90),
  minMessages: z.number().int().min(1).max(10_000_000),
  enabled: z.boolean(),
})
