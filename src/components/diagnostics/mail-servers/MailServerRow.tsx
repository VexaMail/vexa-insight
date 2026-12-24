import { StatusPill } from '@/components/ui'
import {
  MAIL_SERVER_STATUS_LABELS,
  MAIL_SERVER_STATUS_TONES,
} from '@/constants/mail-servers'
import { MailServerCertificateLine } from './MailServerCertificateLine'
import type { MailServerRowProps } from './MailServerRowProps'

export function MailServerRow({ server, checkedAt }: MailServerRowProps) {
  const { address, banner, certificate, host, problem, status, tlsVersion } =
    server
  return (
    <li className="space-y-1 py-2.5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-medium break-all">{host}</span>
        <StatusPill tone={MAIL_SERVER_STATUS_TONES[status]}>
          {MAIL_SERVER_STATUS_LABELS[status]}
        </StatusPill>
        <span className="text-muted-foreground text-xs">
          {[address, tlsVersion].filter(Boolean).join(' · ')}
        </span>
      </div>
      {problem ? <p className="break-words">{problem}</p> : null}
      {certificate ? (
        <MailServerCertificateLine
          certificate={certificate}
          checkedAt={checkedAt}
        />
      ) : null}
      {banner ? (
        <p className="text-muted-foreground font-mono text-xs break-all">
          {banner}
        </p>
      ) : null}
    </li>
  )
}
