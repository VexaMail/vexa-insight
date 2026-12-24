import { StatusPill } from '@/components/ui'
import type { StoredStatePillProps } from './StoredStatePillProps'

/** Whether a section is set up; a failed load says so, never "not set up". */
export function StoredStatePill({
  isSet,
  setLabel,
  unsetLabel,
  loadFailed,
}: Readonly<StoredStatePillProps>) {
  if (loadFailed) {
    return (
      <StatusPill tone="danger" dot>
        Could not load
      </StatusPill>
    )
  }
  return (
    <StatusPill tone={isSet ? 'success' : 'unknown'} dot>
      {isSet ? setLabel : unsetLabel}
    </StatusPill>
  )
}
