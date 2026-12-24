import { cn } from '@/lib/utils'
import type { StatTileProps } from '@/types/ui'
import { ConsoleLink } from './ConsoleLink'
import { StatTileBody } from './StatTileBody'
import { StatTileFeatureBody } from './StatTileFeatureBody'

/**
 * One number with its label and context. Every KPI strip uses it, so a value
 * always reads the same way: label, figure, then what the figure is out of.
 * Both variants share padding, minimum height, figure size and hint style.
 */
export function StatTile({
  href,
  className,
  variant = 'compact',
  ...body
}: Readonly<StatTileProps>) {
  const content =
    variant === 'feature' ? (
      <StatTileFeatureBody {...body} />
    ) : (
      <StatTileBody {...body} />
    )
  if (href) {
    return (
      <ConsoleLink
        href={href}
        className={cn(
          'glass-card-hover focus-visible:ring-ring block min-h-[112px] min-w-0 p-4 focus-visible:ring-2 focus-visible:outline-none',
          className,
        )}
      >
        {content}
      </ConsoleLink>
    )
  }
  return (
    <div className={cn('glass-card min-h-[112px] min-w-0 p-4', className)}>
      {content}
    </div>
  )
}
