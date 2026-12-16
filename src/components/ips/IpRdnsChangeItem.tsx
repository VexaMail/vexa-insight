import type { IpRdnsChangeItemProps } from '@/types/ip-rdns'
import { formatRelativeDate } from '@/utils/format'
import { describeRdnsChange } from '@/utils/ips'

/** One reverse DNS change: when it was seen and what changed. */
export function IpRdnsChangeItem({ change }: Readonly<IpRdnsChangeItemProps>) {
  const seen = formatRelativeDate(change.observedAt)
  return (
    <li className="flex flex-col gap-0.5 py-2 text-sm sm:flex-row sm:gap-4">
      <span
        className="text-muted-foreground shrink-0 sm:w-32"
        title={seen.absolute}
      >
        {seen.relative}
      </span>
      <span className="flex min-w-0 flex-col">
        {describeRdnsChange(change).map((line) => (
          <span key={line} className="break-words">
            {line}
          </span>
        ))}
      </span>
    </li>
  )
}
