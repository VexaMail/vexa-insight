import { Panel, StatusPill } from '@/components/ui'
import {
  AUTH_RESULTS_ORIGIN_LABELS,
  AUTH_RESULTS_ORIGIN_TONES,
} from '@/constants/message-test'
import type { MessageHeadersProps } from './MessageHeadersProps'

/** Every Authentication-Results line, with how far it can be believed. */
export function AuthResultsPanel({ headers }: MessageHeadersProps) {
  const { authResults, receiver } = headers
  if (authResults.length === 0) return null
  return (
    <Panel
      title="Authentication results in the headers"
      description="Anyone can write these lines. One marked Not proven names your server but sits below its Received line: believe it only if your provider removes forged ones."
    >
      <ul className="divide-border divide-y">
        {authResults.map((field) => (
          <li key={field.id} className="space-y-1.5 py-2.5 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-medium break-all">
                {field.server ?? 'No server named'}
              </span>
              {receiver === '' ? null : (
                <StatusPill tone={AUTH_RESULTS_ORIGIN_TONES[field.origin]}>
                  {AUTH_RESULTS_ORIGIN_LABELS[field.origin]}
                </StatusPill>
              )}
            </div>
            <p className="text-muted-foreground font-mono text-xs">
              {field.clauses
                .map(({ method, result }) => `${method}=${result}`)
                .join('  ') || 'No results'}
            </p>
          </li>
        ))}
      </ul>
    </Panel>
  )
}
