import type { ImapAccountConfig } from '@/types/config'

/** A complete mailbox that reads INBOX only and leaves its mail alone. */
export function testMailbox(
  options: Partial<ImapAccountConfig> = {},
): ImapAccountConfig {
  return {
    id: 1,
    server: 'imap.example.com',
    port: 993,
    username: 'dmarc@example.com',
    password: 'secret',
    fetchIncludeTrash: false,
    fetchIncludeAllFolders: false,
    postProcessAction: 'none',
    postProcessFolder: null,
    moveToTrashAfterProcess: false,
    markAsReadAfterProcess: false,
    ...options,
  }
}
