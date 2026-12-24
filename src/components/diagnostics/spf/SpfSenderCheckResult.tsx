import { StatusPill } from '@/components/ui'
import { SPF_RESULT_MEANINGS } from '@/constants/diagnostics'
import type { SpfSenderCheckResultProps } from './SpfSenderCheckResultProps'
import { SpfSenderCheckSteps } from './SpfSenderCheckSteps'

/** The result a receiver would reach, what it cost and how it got there. */
export function SpfSenderCheckResult({
  evaluation,
}: Readonly<SpfSenderCheckResultProps>) {
  const { identity, result, voidLookups } = evaluation
  const { tone, meaning } = SPF_RESULT_MEANINGS[result]
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
        <StatusPill tone={tone} variant="solid">
          {result}
        </StatusPill>
        <span className="text-foreground text-sm">{meaning}</span>
      </div>
      {evaluation.reason === null ? null : (
        <p className="text-foreground text-sm break-words">
          Reason: {evaluation.reason}
        </p>
      )}
      <p className="text-muted-foreground text-xs break-words">
        {identity.ip} as {identity.sender}, HELO {identity.helo}. DNS lookups:{' '}
        {evaluation.lookupCount} of {evaluation.lookupLimit}. Empty answers:{' '}
        {voidLookups.length} of {evaluation.voidLookupLimit}
        {voidLookups.length > 0 ? ` (${voidLookups.join(', ')})` : ''}.
      </p>
      <SpfSenderCheckSteps steps={evaluation.steps} />
    </div>
  )
}
