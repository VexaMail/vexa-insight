import { alertRuleFieldsSchema } from './alertRuleFieldsSchema'

/** Body of `POST /api/v1/admin/alert-rules`; `PATCH` takes any subset. */
export const alertRuleInputSchema = alertRuleFieldsSchema.extend({
  domainName: alertRuleFieldsSchema.shape.domainName.default(null),
  /** `new_source` rules ignore it, so they need not send one. */
  threshold: alertRuleFieldsSchema.shape.threshold.default(10),
  windowDays: alertRuleFieldsSchema.shape.windowDays.default(7),
  minMessages: alertRuleFieldsSchema.shape.minMessages.default(100),
  enabled: alertRuleFieldsSchema.shape.enabled.default(true),
})
