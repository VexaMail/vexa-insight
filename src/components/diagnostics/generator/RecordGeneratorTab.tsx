import {
  dmarcFieldsFromTags,
  mtaStsFieldsFromDns,
  spfPrefillFromRecord,
  tlsRptFieldsFromDns,
} from '@/utils/diagnostics'
import { DmarcGenerator } from './DmarcGenerator'
import { MtaStsGenerator } from './MtaStsGenerator'
import type { RecordGeneratorTabProps } from './RecordGeneratorTabProps'
import { SpfGenerator } from './SpfGenerator'
import { TlsRptGenerator } from './TlsRptGenerator'

/** One form per record, each starting from what the last run found. */
export function RecordGeneratorTab({
  dns,
  checkedAt,
  domainId,
}: Readonly<RecordGeneratorTabProps>) {
  const dmarc = dmarcFieldsFromTags(dns.dmarcTags)
  const spf = spfPrefillFromRecord(dns.spf)
  const mtaSts = mtaStsFieldsFromDns({ dns, checkedAt })
  const tlsRpt = tlsRptFieldsFromDns(dns)
  // Each form is keyed by what it starts from, so a run that finds another
  // record starts it again. The policy id only follows the clock.
  return (
    <>
      <p className="text-muted-foreground max-w-3xl text-sm">
        Each form starts from the records published at the last run. Nothing is
        published from here: copy the value into your DNS provider, then re-run
        diagnostics to verify it.
      </p>
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <DmarcGenerator
          key={JSON.stringify(dmarc)}
          domain={dns.domain}
          initial={dmarc}
        />
        <SpfGenerator
          key={JSON.stringify(spf)}
          domain={dns.domain}
          domainId={domainId}
          prefill={spf}
        />
        <MtaStsGenerator
          key={JSON.stringify({ ...mtaSts, id: null })}
          domain={dns.domain}
          initial={mtaSts}
        />
        <TlsRptGenerator
          key={JSON.stringify(tlsRpt)}
          domain={dns.domain}
          initial={tlsRpt}
        />
      </div>
    </>
  )
}
