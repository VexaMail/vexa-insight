import type { NavigatorPositionProps } from '@/types/ui'

/** "Viewing N of M" with both numbers emphasised. */
export function NavigatorPosition({
  currentIndex,
  total,
}: Readonly<NavigatorPositionProps>) {
  return (
    <span className="text-muted-foreground">
      Viewing{' '}
      <span className="text-foreground font-semibold">{currentIndex + 1}</span>{' '}
      of <span className="text-foreground font-semibold">{total}</span>
    </span>
  )
}
