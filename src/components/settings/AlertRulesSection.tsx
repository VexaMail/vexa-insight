import { alertRuleEvents } from '@/utils/alerts'
import { BellRing } from 'lucide-react'
import { AdminListNotice } from './AdminListNotice'
import { AlertDeliveryWarning } from './AlertDeliveryWarning'
import { AlertRuleEditorDialog } from './AlertRuleEditorDialog'
import { AlertRuleKindLegend } from './AlertRuleKindLegend'
import { AlertRuleList } from './AlertRuleList'
import type { AlertRulesSectionProps } from './AlertRulesSectionProps'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import { ListEmptyState } from './ListEmptyState'
import { SectionAddButton } from './SectionAddButton'
import { SettingsSection } from './SettingsSection'

/** Alert rules, checked daily, saved the moment they change. */
export function AlertRulesSection({
  rules,
  webhooks,
  reportDays,
}: Readonly<AlertRulesSectionProps>) {
  const { collection, editor, actions } = rules
  return (
    <SettingsSection
      anchorId="alert-rules"
      headingId="settings-alert-rules-heading"
      icon={<BellRing />}
      iconTone="info"
      title="Alert rules"
      description="Checked once a day. A compliance rule fires at most once per window for each domain, a new-source rule once per address. Each firing is kept and sent to your webhooks."
      actions={
        <SectionAddButton label="Add rule" onClick={editor.openCreate} />
      }
    >
      <AlertRuleKindLegend />
      {alertRuleEvents(collection.items).map((event) => (
        <AlertDeliveryWarning key={event} event={event} webhooks={webhooks} />
      ))}
      <AdminListNotice notice={actions.notice} error={collection.error} />
      {collection.items.length === 0 ? (
        <ListEmptyState
          loading={collection.loading}
          loadingLabel="Loading rules…"
          title="No alert rule yet"
          hint="A common start: a compliance drop of 10 pp over 7 days, for every domain."
        />
      ) : (
        <AlertRuleList rules={rules} reportDays={reportDays} />
      )}
      <AlertRuleEditorDialog editor={editor} />
      <ConfirmDeleteDialog
        target={actions.pendingDelete}
        noun="alert rule"
        consequence="Its condition is no longer checked."
        onCancel={actions.cancelDelete}
        onConfirm={() => {
          void actions.confirmDelete()
        }}
      />
    </SettingsSection>
  )
}
