import { IconTile } from '@/components/ui'
import type { IpFactProps } from '@/types/ips'

/** One labelled fact of the facts strip, led by its icon. */
export function IpFact({
  label,
  icon,
  tone = 'info',
  children,
  sub,
}: Readonly<IpFactProps>) {
  return (
    <div className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-center gap-x-3">
      <dt className="contents">
        <span className="row-span-3 self-center">
          <IconTile tone={tone} size="sm">
            {icon}
          </IconTile>
        </span>
        <span className="text-muted-foreground text-xs">{label}</span>
      </dt>
      <dd className="text-foreground mt-0.5 truncate text-sm font-medium">
        {children}
      </dd>
      {sub ? (
        <dd className="text-muted-foreground truncate text-xs">{sub}</dd>
      ) : null}
    </div>
  )
}
