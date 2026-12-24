import type { FetchAttachmentsOptions, MailboxListItem } from '@/types/imap'
import { hasNoMessages } from './hasNoMessages'
import { hasTrashUse } from './hasTrashUse'

/**
 * Builds the ordered list of folder paths to process for ingestion (INBOX,
 * optional Trash, optional all). Folders that cannot hold mail are left out.
 */
export function buildIngestionFolderList(
  mailboxes: MailboxListItem[],
  options: FetchAttachmentsOptions,
): string[] {
  const readable = mailboxes.filter((m) => !hasNoMessages(m))
  const paths = readable.map((m) => m.path)
  const trashPath = readable.find(hasTrashUse)?.path
  const folders: string[] = ['INBOX']
  if (options.fetchIncludeTrash && trashPath) {
    folders.push(trashPath)
  }
  if (options.fetchIncludeAllFolders) {
    for (const p of paths) {
      if (p !== 'INBOX' && p !== trashPath && !folders.includes(p)) {
        folders.push(p)
      }
    }
  }
  return folders
}
