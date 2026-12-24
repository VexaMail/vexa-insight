import type { CollectedMessage, ProcessFolderInput } from '@/types/imap'
import { describeFolderError } from '@/utils/imap'
import { processFolder } from './processFolder'

/**
 * Yields the report messages of one open folder. A failure ends this folder
 * and is one error of the poll; the caller goes on with the next one, on a new
 * connection when this one was lost.
 */
export async function* scanFolder(
  input: ProcessFolderInput,
): AsyncGenerator<CollectedMessage> {
  try {
    yield* processFolder(input)
  } catch (err: unknown) {
    input.options.onError?.(describeFolderError(input.folder, err))
  }
}
