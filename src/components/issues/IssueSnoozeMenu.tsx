'use client'

import { DropdownMenu, DropdownMenuItem } from '@/components/ui'
import { SNOOZE_OPTIONS } from '@/constants/dashboard'
import { Clock } from 'lucide-react'
import { IssueIconButton } from './IssueIconButton'
import type { IssueSnoozeMenuProps } from './IssueSnoozeMenuProps'

/**
 * Snooze for a day or a week; the issue returns when the snooze runs out. The
 * menu stays open until the request ends, when `useIssueAction` closes it: the
 * trigger is disabled meanwhile and could not take the focus back.
 */
export function IssueSnoozeMenu({
  action,
  issueTitle,
}: Readonly<IssueSnoozeMenuProps>) {
  return (
    <DropdownMenu
      label={`Snooze: ${issueTitle}`}
      open={action.isSnoozeMenuOpen}
      onOpenChange={action.setSnoozeMenuOpen}
      contentClassName="w-44"
      triggerAsChild
      trigger={
        <IssueIconButton
          label={`Snooze: ${issueTitle}`}
          shortLabel="Snooze"
          disabled={action.pending !== null}
        >
          <Clock aria-hidden />
        </IssueIconButton>
      }
    >
      <p aria-hidden className="text-muted-foreground px-2.5 py-1.5 text-xs">
        Snooze for
      </p>
      {SNOOZE_OPTIONS.map((option) => (
        <DropdownMenuItem
          key={option.hours}
          keepOpen
          disabled={action.pending !== null}
          onSelect={() => {
            action.act('snooze', option.hours)
          }}
        >
          {option.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenu>
  )
}
