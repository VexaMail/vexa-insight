import {
  REPORT_EVENT_LIMIT,
  REPORT_EVENT_WINDOW_MS,
} from '@/constants/notifications'
import type { WebhookEvent } from '@/types/notifications'
import { log } from '@/utils/log'
import { checkRateLimit } from '@/utils/rateLimit'
import { fireAndForgetDispatch } from './fireAndForgetDispatch'

/**
 * Dispatches an event caused by an ingested report. Whoever sends reports
 * decides how many arrive, so each event is limited per domain; past the limit
 * the report is still stored and only its webhook is left out.
 */
export function dispatchReportEvent(
  event: WebhookEvent,
  domain: string,
  data: Record<string, unknown>,
): void {
  const key = `webhook:${event}:${domain.toLowerCase()}`
  if (!checkRateLimit(key, REPORT_EVENT_LIMIT, REPORT_EVENT_WINDOW_MS)) {
    log.warn('webhook.report_event_suppressed', { event, domain })
    return
  }
  fireAndForgetDispatch(event, { domain, ...data })
}
