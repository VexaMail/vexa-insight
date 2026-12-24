import { spfStepOutcome } from '@/utils/diagnostics'
import type { SpfSenderCheckStepsProps } from './SpfSenderCheckStepsProps'

/** The terms the check read, in order; the ones inside an include are indented. */
export function SpfSenderCheckSteps({
  steps,
}: Readonly<SpfSenderCheckStepsProps>) {
  if (steps.length === 0) return null
  return (
    <ol
      aria-label="Terms checked, in order"
      className="border-border divide-border divide-y rounded-md border"
    >
      {steps.map((step, index) => (
        <li
          key={`${String(index)}-${step.term}`}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 px-3 py-1.5 text-xs"
        >
          <span
            className="min-w-0"
            style={{ paddingLeft: `${String(step.depth)}rem` }}
          >
            <code className="text-foreground font-mono break-all">
              {step.term}
            </code>{' '}
            <span className="text-muted-foreground break-all">
              in {step.domain}
            </span>
          </span>
          <span
            className={
              step.matched !== false
                ? 'text-foreground font-medium'
                : 'text-muted-foreground'
            }
          >
            {spfStepOutcome(step.matched)}
          </span>
        </li>
      ))}
    </ol>
  )
}
