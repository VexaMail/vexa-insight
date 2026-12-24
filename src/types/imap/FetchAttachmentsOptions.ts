import type { EmailProgressPayload } from '@/types/dashboard'

/**
 * Options for fetchAttachments: folder selection, progress, move-to-trash, abort.
 */
export type FetchAttachmentsOptions = {
  getAbortRequested?: (() => Promise<boolean>) | undefined
  onEmailProgress?:
    ((payload: EmailProgressPayload) => Promise<void> | void) | undefined
  onBatchProgress?:
    | ((
        processed: number,
        processing: number,
        total: number,
        etaMs: number,
      ) => Promise<void> | void)
    | undefined
  onStatus?: ((statusText: string) => Promise<void> | void) | undefined
  /** Called for each message an earlier poll had processed. */
  onAlreadyProcessed?: (() => void) | undefined
  /** Takes one line per failure that left mail unread but did not end the poll. */
  onError?: ((line: string) => void) | undefined
  postProcessAction: string
  postProcessFolder: string | null | undefined
  fetchIncludeTrash: boolean
  fetchIncludeAllFolders: boolean
  moveToTrashAfterProcess: boolean
  /**
   * Path of the mailbox flagged \\Trash. Resolved by `fetchAttachments` once
   * the mailbox list is known, not supplied by callers.
   */
  trashPath?: string | null | undefined
  markAsReadAfterProcess: boolean
  jobRunId?: number | undefined
}
