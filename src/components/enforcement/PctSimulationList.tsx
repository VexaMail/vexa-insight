import { ENFORCEMENT_WINDOW_DAYS } from '@/constants/enforcement'
import type { PctSimulationListProps } from './PctSimulationListProps'

/** Failing mail each `pct=` step would have acted on over the window. */
export function PctSimulationList({
  simulations,
}: Readonly<PctSimulationListProps>) {
  return (
    <div className="space-y-2">
      <p className="text-muted-foreground text-xs">
        Estimated messages affected at each step, from the last{' '}
        {ENFORCEMENT_WINDOW_DAYS} days
      </p>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {simulations.map((simulation) => (
          <li
            key={simulation.pct}
            className="border-border rounded-md border px-3 py-2"
          >
            <span className="text-muted-foreground block font-mono text-xs">
              {simulation.pct}%
            </span>
            <span className="text-foreground block font-mono text-sm font-semibold tabular-nums">
              {simulation.affectedMessages.toLocaleString('en-US')}
            </span>
            <span className="text-muted-foreground block text-xs">
              {simulation.legitimateMessagesAffected.toLocaleString('en-US')}{' '}
              legitimate
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
