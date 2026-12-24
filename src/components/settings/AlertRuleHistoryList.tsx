'use client'

import { ALERT_FIRING_SHOWN_MATCHES } from '@/constants/alerts'
import { ALERT_RULES_API_PATH } from '@/constants/settings'
import { useAdminCollection } from '@/hooks/settings'
import type { AlertFiring } from '@/types/alerts'
import { formatDateTime, formatRelativeDate } from '@/utils/format'
import { AdminListNotice } from './AdminListNotice'
import { AlertMatchLine } from './AlertMatchLine'
import type { AlertRuleHistoryListProps } from './AlertRuleHistoryListProps'
import { ListEmptyState } from './ListEmptyState'

/** The stored firings of one rule, loaded when it is shown. */
export function AlertRuleHistoryList({
  ruleId,
}: Readonly<AlertRuleHistoryListProps>) {
  const { items, loading, error } = useAdminCollection<AlertFiring>(
    `${ALERT_RULES_API_PATH}/${String(ruleId)}/firings`,
  )
  if (error !== null) return <AdminListNotice notice={null} error={error} />
  if (items.length === 0) {
    return (
      <ListEmptyState
        loading={loading}
        loadingLabel="Loading firings…"
        title="No firing stored"
        hint="Each time the rule fires, what it fired for is listed here."
      />
    )
  }
  return (
    <ul className="divide-border divide-y">
      {items.map(({ id, firedAt, matches }) => (
        <li key={id} className="space-y-1.5 py-3 first:pt-0 last:pb-0">
          <p
            className="text-muted-foreground text-xs"
            title={formatRelativeDate(firedAt).relative}
          >
            {formatDateTime(new Date(firedAt * 1000))}
          </p>
          {matches.slice(0, ALERT_FIRING_SHOWN_MATCHES).map((match) => (
            <AlertMatchLine
              key={`${match.domain} ${'ip' in match ? match.ip : ''}`}
              match={match}
            />
          ))}
          {matches.length > ALERT_FIRING_SHOWN_MATCHES ? (
            <p className="text-muted-foreground text-xs">
              and {matches.length - ALERT_FIRING_SHOWN_MATCHES} more
            </p>
          ) : null}
        </li>
      ))}
    </ul>
  )
}
