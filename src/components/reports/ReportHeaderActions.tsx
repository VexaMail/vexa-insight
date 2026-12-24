import { Button, ConsoleLink } from '@/components/ui'
import type { ReportHeaderActionsProps } from '@/types/reports'
import { ArrowRight, Globe, Stethoscope } from 'lucide-react'

/** Where to go next from a report: the domain, then its live DNS checks. */
export function ReportHeaderActions({
  domain,
}: Readonly<ReportHeaderActionsProps>) {
  const encoded = encodeURIComponent(domain)
  return (
    <>
      <Button asChild variant="outline" className="h-10">
        <ConsoleLink href={`/diagnostics/${encoded}`}>
          <Stethoscope aria-hidden="true" />
          DNS diagnostics
          <ArrowRight aria-hidden="true" />
        </ConsoleLink>
      </Button>
      <Button asChild variant="outline" className="h-10">
        <ConsoleLink href={`/domains/${encoded}`}>
          <Globe aria-hidden="true" />
          Open domain
        </ConsoleLink>
      </Button>
    </>
  )
}
