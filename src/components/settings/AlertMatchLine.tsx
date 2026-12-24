import { describeAlertMatch } from '@/utils/settings'
import Link from 'next/link'
import type { AlertMatchLineProps } from './AlertMatchLineProps'

/** One domain or address a rule fired for, with its numbers. */
export function AlertMatchLine({ match }: Readonly<AlertMatchLineProps>) {
  return (
    <div className="text-xs">
      <p className="text-foreground font-mono break-all">
        {match.domain}
        {'ip' in match ? (
          <>
            {' · '}
            <Link
              href={`/ips/${encodeURIComponent(match.ip)}`}
              className="text-primary hover:underline"
            >
              {match.ip}
            </Link>
          </>
        ) : null}
      </p>
      <p className="text-muted-foreground">{describeAlertMatch(match)}</p>
    </div>
  )
}
