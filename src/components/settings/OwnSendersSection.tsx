'use client'

import { useOwnSendersSection } from '@/hooks/settings'
import { ServerCog } from 'lucide-react'
import { AdminListNotice } from './AdminListNotice'
import { ConfirmDeleteDialog } from './ConfirmDeleteDialog'
import { ListEmptyState } from './ListEmptyState'
import { OwnSenderEditorDialog } from './OwnSenderEditorDialog'
import { OwnSenderRow } from './OwnSenderRow'
import { SectionAddButton } from './SectionAddButton'
import { SettingsSection } from './SettingsSection'

/** The operator's own servers, saved the moment they change. */
export function OwnSendersSection() {
  const { collection, editor, actions } = useOwnSendersSection()
  return (
    <SettingsSection
      anchorId="own-servers"
      headingId="settings-own-servers-heading"
      icon={<ServerCog />}
      title="Your servers"
      description="Name the addresses you send from. Reports show the name instead of an unknown sender, and enforcement readiness counts their failing mail as legitimate."
      actions={
        <SectionAddButton label="Add server" onClick={editor.openCreate} />
      }
    >
      <AdminListNotice notice={actions.notice} error={collection.error} />
      {collection.items.length === 0 ? (
        <ListEmptyState
          loading={collection.loading}
          failed={collection.error !== null}
          loadingLabel="Loading servers…"
          title="No server named yet"
          hint="Known services such as mailbox providers are recognised without this."
        />
      ) : (
        <ul className="border-border divide-border -mx-4 -mb-4 divide-y border-t first:-mt-4 first:border-t-0">
          {collection.items.map((sender) => (
            <OwnSenderRow
              key={sender.id}
              sender={sender}
              actions={actions}
              onEdit={() => {
                editor.openEdit(sender)
              }}
            />
          ))}
        </ul>
      )}
      <OwnSenderEditorDialog editor={editor} />
      <ConfirmDeleteDialog
        target={actions.pendingDelete}
        noun="server"
        consequence="Its addresses go back to the name the sender catalog gives them, if any."
        onCancel={actions.cancelDelete}
        onConfirm={() => {
          void actions.confirmDelete()
        }}
      />
    </SettingsSection>
  )
}
