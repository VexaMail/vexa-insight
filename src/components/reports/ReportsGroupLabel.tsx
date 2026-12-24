import { IpFlag } from '@/components/ips'
import { ConsoleLink } from '@/components/ui'
import type { ReportsGroupLabelProps } from '@/types/reports'

/** Name of a group with its flag, linked when there is a page for it. */
export function ReportsGroupLabel({
  row,
  href,
}: Readonly<ReportsGroupLabelProps>) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      {row.countryCode === null ? null : (
        <IpFlag countryCode={row.countryCode} />
      )}
      <span className="min-w-0">
        {href === null ? (
          <span className="text-foreground block break-words">{row.label}</span>
        ) : (
          <ConsoleLink
            href={href}
            className="text-primary focus-visible:ring-ring block rounded-sm break-words hover:underline focus-visible:ring-2 focus-visible:outline-none"
          >
            {row.label}
          </ConsoleLink>
        )}
        {row.detail === null ? null : (
          <span className="text-muted-foreground block font-mono text-xs break-all">
            {row.detail}
          </span>
        )}
      </span>
    </span>
  )
}
