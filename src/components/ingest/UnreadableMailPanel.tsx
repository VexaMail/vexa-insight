import { Panel } from '@/components/ui'
import type { UnreadableMailPanelProps } from '@/types/ingest'
import { MailWarning } from 'lucide-react'
import { RetryUnreadableMailButton } from './RetryUnreadableMailButton'
import { UnreadableMailRow } from './UnreadableMailRow'

/** The report mail nothing could be read from, for administrators. */
export function UnreadableMailPanel({
  mails,
}: Readonly<UnreadableMailPanelProps>) {
  return (
    <Panel
      flush
      title="Mail that could not be read"
      description="These messages looked like reports but held none this version understands. Kept ones are tried again after each update. The newest 100 are listed."
      icon={<MailWarning aria-hidden />}
      actions={
        mails.some((mail) => mail.isKept) ? <RetryUnreadableMailButton /> : null
      }
    >
      <ul className="divide-border divide-y">
        {mails.map((mail) => (
          <UnreadableMailRow key={mail.id} mail={mail} />
        ))}
      </ul>
    </Panel>
  )
}
