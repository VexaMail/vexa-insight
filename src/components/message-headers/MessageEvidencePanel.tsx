import { Panel } from '@/components/ui'
import { EvidenceRow } from './EvidenceRow'
import type { MessageHeadersProps } from './MessageHeadersProps'
import { ServerVerdicts } from './ServerVerdicts'

/** What the reader's own server says about the sender. */
export function MessageEvidencePanel({ headers }: MessageHeadersProps) {
  const { evidence, receiver } = headers
  const { headerFromCount, headerFromDomain } = evidence
  return (
    <Panel
      title="Sender"
      description="It says who sent the message, not whether it lands in the inbox."
    >
      <dl className="divide-border divide-y">
        <EvidenceRow label="Sender’s domain">
          {headerFromDomain ?? 'No address in From'}
          {headerFromCount > 1 ? (
            <span className="text-danger">
              {String(headerFromCount)} From fields: a common sign of forgery
            </span>
          ) : null}
        </EvidenceRow>
        {receiver === '' ? (
          <EvidenceRow label="Results">
            <span className="text-muted-foreground">
              Choose your mail server above to see what it verified.
            </span>
          </EvidenceRow>
        ) : (
          <ServerVerdicts evidence={evidence} />
        )}
      </dl>
    </Panel>
  )
}
