import type { EvidenceRowProps } from './EvidenceRowProps'

export function EvidenceRow({ label, children }: EvidenceRowProps) {
  return (
    <div className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
      <dt className="text-muted-foreground text-sm">{label}</dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-2 text-sm break-words">
        {children}
      </dd>
    </div>
  )
}
