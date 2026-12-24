import { CHUNK_UID_COUNT } from '@/constants/ingest'
import type { CollectedMessage, ProcessFolderInput } from '@/types/imap'
import { buildDmarcSearchQuery } from '@/utils/imap'
import { emitStatus } from './emitStatus'
import { processChunk } from './processChunk'

/** Scan one mailbox folder, yielding every report message it holds. */
export async function* processFolder(
  input: ProcessFolderInput,
): AsyncGenerator<CollectedMessage> {
  const { client, account, folder, since, options } = input

  await emitStatus(
    options,
    `Searching for DMARC emails in ${folder} on ${account.server}…`,
  )

  const uids = await client.search(buildDmarcSearchQuery(since), { uid: true })
  // imapflow answers a refused search with `false` instead of throwing.
  if (!Array.isArray(uids)) throw new Error('the mail server refused to search')
  const uidList = uids
  const folderTotalEmails = uidList.length
  if (folderTotalEmails === 0) {
    await emitStatus(
      options,
      `No emails found in ${folder} on ${account.server}`,
    )
    return
  }

  await emitStatus(
    options,
    `Found ${folderTotalEmails.toLocaleString('en-US')} emails in ${folder} on ${account.server}`,
  )

  const startTime = Date.now()
  let folderProcessedCount = 0
  for (let i = 0; i < uidList.length; i += CHUNK_UID_COUNT) {
    if (options.getAbortRequested && (await options.getAbortRequested())) break

    const chunkGenerator = processChunk({
      client,
      account,
      folder,
      chunk: uidList.slice(i, i + CHUNK_UID_COUNT),
      chunkIndex: Math.floor(i / CHUNK_UID_COUNT),
      chunkSize: CHUNK_UID_COUNT,
      folderTotalEmails,
      folderProcessedCount,
      startTime,
      options,
    })
    folderProcessedCount = yield* chunkGenerator
  }

  await emitStatus(
    options,
    `Completed ${folder} on ${account.server}: ${folderProcessedCount.toLocaleString('en-US')} emails scanned`,
  )
  if (options.onBatchProgress && folderProcessedCount > 0) {
    await options.onBatchProgress(folderProcessedCount, 0, folderTotalEmails, 0)
  }
}
