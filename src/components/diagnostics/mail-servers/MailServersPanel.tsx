'use client'

import { Button, Panel } from '@/components/ui'
import { useMailServers } from '@/hooks/mail-servers'
import { Server } from 'lucide-react'
import type { MailServersPanelProps } from './MailServersPanelProps'
import { MailServersResult } from './MailServersResult'

/** Tests whether the domain's mail servers answer and encrypt. */
export function MailServersPanel({ domainId, stored }: MailServersPanelProps) {
  const { report, error, pending, check } = useMailServers(domainId, stored)
  return (
    <Panel
      icon={<Server />}
      title="Mail servers"
      description="Connects to each MX server on port 25 and checks its TLS certificate. No message is sent."
      actions={
        <Button
          variant="outline"
          className="h-10 print:hidden"
          disabled={pending}
          onClick={check}
        >
          {pending ? 'Testing…' : report ? 'Test again' : 'Test now'}
        </Button>
      }
    >
      {error === null ? null : (
        <p role="alert" className="text-danger mb-3 text-sm">
          {error}
        </p>
      )}
      <div aria-live="polite">
        {report === null ? (
          <p className="text-muted-foreground text-sm">Not tested yet.</p>
        ) : (
          <MailServersResult report={report} />
        )}
      </div>
    </Panel>
  )
}
