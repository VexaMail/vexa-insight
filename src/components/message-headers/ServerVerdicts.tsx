import { isDkimAligned } from '@/utils/message-test'
import { EvidenceRow } from './EvidenceRow'
import type { ServerVerdictsProps } from './ServerVerdictsProps'
import { Verdict } from './Verdict'

/** What the trusted server saw and verified. */
export function ServerVerdicts({ evidence }: ServerVerdictsProps) {
  const { dkim, headerFromDomain, spf } = evidence
  return (
    <>
      <EvidenceRow label="Came from">
        {evidence.sourceIp ?? 'No address recorded'}
      </EvidenceRow>
      <EvidenceRow label="SPF">
        <Verdict {...spf} />
      </EvidenceRow>
      <EvidenceRow label="DKIM">
        {dkim.results.length === 0 ? <Verdict result={null} /> : null}
        {dkim.results.map((result) => (
          <Verdict
            key={`${result.domain ?? ''} ${result.selector ?? ''} ${result.result}`}
            result={result.result}
            domain={result.domain}
            aligned={isDkimAligned([result], headerFromDomain)}
          />
        ))}
      </EvidenceRow>
      <EvidenceRow label="DMARC">
        <Verdict result={evidence.dmarcResult} />
      </EvidenceRow>
    </>
  )
}
