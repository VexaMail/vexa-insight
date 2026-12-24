'use client'

import { Panel } from '@/components/ui'
import { useSpfEvaluation } from '@/hooks/diagnostics'
import { MailSearch } from 'lucide-react'
import { SpfSenderCheckForm } from './SpfSenderCheckForm'
import type { SpfSenderCheckProps } from './SpfSenderCheckProps'
import { SpfSenderCheckResult } from './SpfSenderCheckResult'

/** Answers "would SPF pass for mail from this address?" against live DNS. */
export function SpfSenderCheck({
  domain,
  domainId,
}: Readonly<SpfSenderCheckProps>) {
  const { evaluation, error, pending, run } = useSpfEvaluation(domainId)
  return (
    <Panel
      className="print:hidden"
      icon={<MailSearch />}
      title="Check a sender"
      description="Evaluates the published SPF record for one address, the way a receiver does. Nothing is stored."
    >
      <div className="space-y-4">
        <SpfSenderCheckForm domain={domain} pending={pending} onCheck={run} />
        {error === null ? null : (
          <p role="alert" className="text-danger text-sm">
            {error}
          </p>
        )}
        <div aria-live="polite">
          {evaluation === null ? null : (
            <SpfSenderCheckResult evaluation={evaluation} />
          )}
        </div>
      </div>
    </Panel>
  )
}
