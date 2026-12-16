import type { NavigatorScopeToggleProps } from '@/types/ui'
import { navigatorScopeButtonClassName } from '@/utils/ui'

export function NavigatorScopeToggle({
  scopeMode,
  onFiltered,
  onAll,
}: Readonly<NavigatorScopeToggleProps>) {
  return (
    <div className="border-border ml-2 flex items-center gap-2 border-l pl-4">
      <span className="text-muted-foreground text-xs">Scope:</span>
      <button
        type="button"
        aria-pressed={scopeMode === 'filtered'}
        onClick={onFiltered}
        className={navigatorScopeButtonClassName(scopeMode === 'filtered')}
      >
        Filtered
      </button>
      <button
        type="button"
        aria-pressed={scopeMode === 'all'}
        onClick={onAll}
        className={navigatorScopeButtonClassName(scopeMode === 'all')}
      >
        All
      </button>
    </div>
  )
}
