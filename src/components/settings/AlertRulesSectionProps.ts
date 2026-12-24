import type {
  AdminCollectionState,
  UseAlertRulesSectionReturn,
  WebhookEndpointPublic,
} from '@/types/settings'

export type AlertRulesSectionProps = {
  readonly rules: UseAlertRulesSectionReturn
  /** The webhook endpoints, to say whether a firing rule reaches anyone. */
  readonly webhooks: AdminCollectionState<WebhookEndpointPublic>
  /** Days reports are kept; 0 keeps them forever. */
  readonly reportDays: number
}
