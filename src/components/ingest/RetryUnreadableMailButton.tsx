'use client'

import { useRetryUnreadableMail } from '@/hooks/ingest'
import { RefreshCw } from 'lucide-react'

/** Reads the kept mail again now instead of after the next update. */
export function RetryUnreadableMailButton() {
  const { retrying, message, retry } = useRetryUnreadableMail()
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <span className="text-muted-foreground text-xs" role="status">
        {message}
      </span>
      <button
        type="button"
        onClick={retry}
        disabled={retrying}
        className="border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring inline-flex min-h-10 items-center gap-2 rounded-md border px-3 text-sm font-medium transition-colors duration-150 focus-visible:ring-2 focus-visible:outline-none disabled:opacity-60"
      >
        <RefreshCw
          className={`h-4 w-4 ${retrying ? 'animate-spin' : ''}`}
          aria-hidden
        />
        {retrying ? 'Reading' : 'Try again'}
      </button>
    </div>
  )
}
