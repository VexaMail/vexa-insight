import { pluralize } from '@/utils/dashboard'
import { AlertTriangle } from 'lucide-react'
import type { UnresolvedDomainNoticeProps } from './UnresolvedDomainNoticeProps'

/** Shown when "missing" may mean "no answer": a lookup failed or NS came back empty. */
export function UnresolvedDomainNotice({
  domain,
  failedHosts,
  isIncomplete,
}: Readonly<UnresolvedDomainNoticeProps>) {
  return (
    <div
      role="status"
      className="border-warning/35 bg-warning/10 text-foreground flex items-start gap-2 rounded-lg border p-3 text-sm"
    >
      <AlertTriangle
        aria-hidden
        className="text-warning mt-0.5 h-4 w-4 shrink-0"
      />
      {failedHosts.length > 0 ? (
        <p>
          {pluralize(failedHosts.length, 'DNS lookup')} for{' '}
          <span className="font-mono">{domain}</span> got no answer, so a record
          shown as missing below may exist
          {isIncomplete ? ' and this run was not saved' : ''}. Re-run the checks
          to confirm.
        </p>
      ) : (
        <p>
          No NS records came back for{' '}
          <span className="font-mono">{domain}</span>, so the domain may not
          resolve. Re-run the checks to confirm.
        </p>
      )}
    </div>
  )
}
