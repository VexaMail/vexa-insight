import { EmptyState } from '@/components/ui'
import type { ListEmptyStateProps } from './ListEmptyStateProps'

/** An empty settings list: loading, or what to add first. */
export function ListEmptyState({
  loading,
  failed = false,
  loadingLabel,
  title,
  hint,
}: Readonly<ListEmptyStateProps>) {
  if (failed && !loading) {
    return (
      <EmptyState className="p-6">
        <p className="text-foreground font-medium">Could not load this list</p>
        <p className="mt-1 text-xs">Reload the page to see what is stored.</p>
      </EmptyState>
    )
  }
  return (
    <EmptyState className="p-6">
      <p className="text-foreground font-medium">
        {loading ? loadingLabel : title}
      </p>
      {loading ? null : <p className="mt-1 text-xs">{hint}</p>}
    </EmptyState>
  )
}
