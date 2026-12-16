import type { PublicHistoryChangeProps } from '../../types/public-check/PublicHistoryChangeProps'

export function PublicHistoryChange({
  change,
}: Readonly<PublicHistoryChangeProps>) {
  return (
    <li>
      <strong>{change.name}</strong>
      {change.statusBefore === change.statusAfter
        ? ''
        : `: ${change.statusBefore ?? 'absent'} → ${change.statusAfter ?? 'absent'}`}
      {change.dnsUnavailableBefore !== change.dnsUnavailableAfter && (
        <div className="text-xs">
          DNS lookup: {change.dnsUnavailableBefore ? 'unavailable' : 'checked'}{' '}
          → {change.dnsUnavailableAfter ? 'unavailable' : 'checked'}
        </div>
      )}
      {change.summaryChanged ? (
        <div className="text-xs">Diagnostic details changed.</div>
      ) : null}
      {change.added.map((r) => (
        <div key={`+${r}`} className="font-mono text-xs break-all">
          + {r}
        </div>
      ))}
      {change.removed.map((r) => (
        <div key={`-${r}`} className="font-mono text-xs break-all">
          − {r}
        </div>
      ))}
    </li>
  )
}
