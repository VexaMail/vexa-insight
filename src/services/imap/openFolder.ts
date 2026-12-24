import type { ImapAccountConfig } from '@/types/config'
import type { FetchAttachmentsOptions, FolderLock } from '@/types/imap'
import { describeFolderError, isConnectionGone } from '@/utils/imap'
import type { ImapFlow } from 'imapflow'
import { lockFolderWithReconnect } from './lockFolderWithReconnect'

/**
 * Locks a folder for scanning. Null when it cannot be opened, for example for
 * lack of permission: that is one error of the poll, and the other folders are
 * still read. Throws when the server cannot be reached at all.
 */
export async function openFolder(
  client: ImapFlow,
  account: ImapAccountConfig,
  folder: string,
  options: FetchAttachmentsOptions,
): Promise<FolderLock | null> {
  try {
    return await lockFolderWithReconnect(client, account, folder)
  } catch (err: unknown) {
    if (isConnectionGone(client, err)) throw err
    options.onError?.(describeFolderError(folder, err))
    return null
  }
}
