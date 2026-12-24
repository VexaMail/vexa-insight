import { StatusPill } from '@/components/ui'
import { authResultTone } from '@/utils/reports'
import type { VerdictProps } from './VerdictProps'

/** One result of the receiving server, with the domain it is about. */
export function Verdict({ result, domain, aligned }: VerdictProps) {
  if (result === null) {
    return <span className="text-muted-foreground">Not reported</span>
  }
  return (
    <>
      <StatusPill tone={authResultTone(result)}>{result}</StatusPill>
      {domain ? <span>{domain}</span> : null}
      {result === 'pass' && aligned === false ? (
        <span className="text-muted-foreground">
          does not match the sender’s domain
        </span>
      ) : null}
    </>
  )
}
