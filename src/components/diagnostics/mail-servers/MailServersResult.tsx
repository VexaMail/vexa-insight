import { MailServerRow } from './MailServerRow'
import type { MailServersResultProps } from './MailServersResultProps'

export function MailServersResult({ report }: MailServersResultProps) {
  const { checkedAt, servers, skipped } = report
  const isBlocked =
    servers.length > 0 &&
    servers.every(({ status }) => status === 'unreachable')
  return (
    <div className="space-y-3 text-sm">
      {servers.length === 0 ? (
        <p>The domain has no mail servers.</p>
      ) : (
        <ul className="divide-border divide-y">
          {servers.map((server) => (
            <MailServerRow
              key={server.host}
              server={server}
              checkedAt={checkedAt}
            />
          ))}
        </ul>
      )}
      {isBlocked ? (
        <p className="text-muted-foreground">
          If none answers, the network of this instance may block outgoing
          connections to port 25, as many hosting providers do.
        </p>
      ) : null}
      <p className="text-muted-foreground text-xs">
        Tested {checkedAt.slice(0, 16).replace('T', ' ')} UTC.
        {skipped > 0 ? ` ${String(skipped)} more servers not tested.` : ''}
      </p>
    </div>
  )
}
