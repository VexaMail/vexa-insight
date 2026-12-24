import { STATUS_TONE_TEXT_CLASSES } from '@/constants/ui'
import { cn } from '@/lib/utils'
import type { ReportFactProps } from '@/types/reports'

/** One labelled fact of the report strip, its icon tinted by its state. */
export function ReportFact({
  icon,
  label,
  tone = 'neutral',
  children,
}: Readonly<ReportFactProps>) {
  return (
    <div className="bg-card grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-center gap-x-3 px-4 py-3">
      <dt className="contents">
        <span
          aria-hidden
          className={cn(
            'row-span-2 self-center [&_svg]:h-5 [&_svg]:w-5',
            tone === 'neutral'
              ? 'text-muted-foreground'
              : STATUS_TONE_TEXT_CLASSES[tone],
          )}
        >
          {icon}
        </span>
        <span className="text-muted-foreground truncate text-xs">{label}</span>
      </dt>
      <dd className="text-foreground mt-0.5 text-sm font-medium break-words tabular-nums">
        {children}
      </dd>
    </div>
  )
}
