import type { ImapConnectionTestNoteProps } from './ImapConnectionTestNoteProps'

/** The answer of the last connection test, or why one cannot run now. */
export function ImapConnectionTestNote({
  isSaved,
  result,
}: Readonly<ImapConnectionTestNoteProps>) {
  if (!isSaved) {
    return (
      <p className="text-muted-foreground min-w-0 text-xs">
        Save to test this account.
      </p>
    )
  }
  if (result === null) return null
  return (
    <p
      role="status"
      className={`min-w-0 text-xs ${result.ok ? 'text-success' : 'text-danger'}`}
    >
      {result.message}
    </p>
  )
}
