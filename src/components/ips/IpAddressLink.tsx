import { ConsoleLink } from '@/components/ui'
import type { IpAddressLinkProps } from './IpAddressLinkProps'

export function IpAddressLink({ ip, ipAsLink }: IpAddressLinkProps) {
  if (ipAsLink) {
    return (
      <ConsoleLink
        href={`/ips/${encodeURIComponent(ip)}`}
        className="text-foreground hover:text-primary transition-colors"
      >
        <span className="truncate font-mono text-sm text-inherit">{ip}</span>
      </ConsoleLink>
    )
  }

  return (
    <span className="text-foreground truncate font-mono text-sm">{ip}</span>
  )
}
