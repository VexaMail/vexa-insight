import type { PublicHistoryComparisonProps } from '../../types/public-check/PublicHistoryComparisonProps'
import { diffPublicReports } from '../../utils/public-check/diffPublicReports'
import { PublicHistoryChange } from './PublicHistoryChange'
import { PublicHistorySelect } from './PublicHistorySelect'

/** What changed between the chosen saved scan and the current one. */
export function PublicHistoryComparison({
  report,
  older,
  compared,
  onSelect,
}: Readonly<PublicHistoryComparisonProps>) {
  const changes = diffPublicReports(compared, report)
  return (
    <div className="mt-3 text-sm">
      <PublicHistorySelect
        older={older}
        compared={compared}
        onSelect={onSelect}
      />
      <p className="mt-2" aria-live="polite">
        {changes.length ? `${String(changes.length)} changed.` : 'No changes.'}
      </p>
      <ul className="mt-2 list-disc pl-5">
        {changes.map((change) => (
          <PublicHistoryChange key={change.name} change={change} />
        ))}
      </ul>
    </div>
  )
}
