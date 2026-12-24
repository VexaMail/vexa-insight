import { Panel } from '@/components/ui'
import { SOURCE_REVIEW_DESCRIPTION } from '@/constants/ips'
import type { SourceReviewPanelProps } from '@/types/ips'
import { UserCheck } from 'lucide-react'
import { SourceReviewRow } from './SourceReviewRow'

/**
 * The operator's verdict on this source, per domain it sends for. It only
 * changes how Vexa classifies and alerts on the source; it never changes DNS
 * or what receivers do with the mail.
 */
export function SourceReviewPanel({
  ip,
  domains,
  reviews,
  canReview,
}: Readonly<SourceReviewPanelProps>) {
  if (domains.length === 0) return null
  return (
    <Panel
      flush
      icon={<UserCheck />}
      title="Operator review"
      description={
        canReview
          ? SOURCE_REVIEW_DESCRIPTION
          : 'What operators recorded for this source, per domain. Your role can read these verdicts but not change them.'
      }
    >
      <ul className="divide-border divide-y">
        {domains.map((row) => {
          const verdict =
            reviews.find((review) => review.domainName === row.domain)
              ?.verdict ?? null
          return (
            <SourceReviewRow
              // Remount when a refresh brings a verdict saved elsewhere.
              key={`${String(row.domainId)}-${verdict ?? 'none'}`}
              ip={ip}
              domain={row.domain}
              messageCount={row.messageCount}
              initialVerdict={verdict}
              canReview={canReview}
            />
          )
        })}
      </ul>
    </Panel>
  )
}
