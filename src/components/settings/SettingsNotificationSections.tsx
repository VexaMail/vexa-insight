'use client'

import { useAlertRulesSection, useWebhooksSection } from '@/hooks/settings'
import { AlertRulesSection } from './AlertRulesSection'
import type { SettingsNotificationSectionsProps } from './SettingsNotificationSectionsProps'
import { WebhooksSection } from './WebhooksSection'

/**
 * Webhooks and alert rules. They save through their own API calls, so they
 * sit outside the settings form and its save bar.
 */
export function SettingsNotificationSections({
  reportDays,
}: Readonly<SettingsNotificationSectionsProps>) {
  const webhooks = useWebhooksSection()
  const rules = useAlertRulesSection()
  return (
    <div className="grid gap-4 2xl:grid-cols-2">
      <WebhooksSection webhooks={webhooks} />
      <AlertRulesSection
        rules={rules}
        webhooks={webhooks.collection.items}
        reportDays={reportDays}
      />
    </div>
  )
}
