import { StatusPill } from '@/components/ui'
import type { UnreadableMailRowProps } from '@/types/ingest'
import { formatPollStatusTime } from '@/utils/format'

export function UnreadableMailRow({ mail }: Readonly<UnreadableMailRowProps>) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
      <div className="min-w-0 flex-1 basis-64">
        <p className="text-foreground text-sm break-words">
          {mail.subject ?? '(no subject)'}
        </p>
        <p className="text-muted-foreground mt-0.5 text-xs">
          {mail.accountLabel ? `${mail.accountLabel} · ` : ''}
          {mail.emailDate
            ? `sent ${formatPollStatusTime(mail.emailDate)} · `
            : ''}
          found {formatPollStatusTime(mail.seenAt)}
        </p>
      </div>
      {mail.isKept ? (
        <StatusPill tone="info" title="The attachments are stored here">
          Kept
        </StatusPill>
      ) : (
        <StatusPill
          tone="neutral"
          title="Not stored here: it is read from the mailbox again after an update"
        >
          Only in the mailbox
        </StatusPill>
      )}
    </li>
  )
}
