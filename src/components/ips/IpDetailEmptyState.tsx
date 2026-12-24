import type { IpDetailEmptyStateProps } from './IpDetailEmptyStateProps'

export function IpDetailEmptyState({
  message,
}: Readonly<IpDetailEmptyStateProps>) {
  return (
    <div className="border-border bg-secondary/40 text-muted-foreground rounded-lg border border-dashed py-8 text-center text-sm">
      {message}
    </div>
  )
}
