import type { ImapAccountConfig } from '@/types/config'
import { createImapLogger, isImapCleartextAllowed } from '@/utils/imap'
import { ImapFlow } from 'imapflow'

/**
 * Creates an ImapFlow client for the given account (not connected).
 */
export function createClient(account: ImapAccountConfig): ImapFlow {
  const { server, port, username, password } = account
  const secure = port === 993
  const client = new ImapFlow({
    host: server,
    port,
    secure,
    ...(secure || isImapCleartextAllowed() ? {} : { doSTARTTLS: true }),
    auth: { user: username, pass: password },
    logger: createImapLogger(),
  })
  return client
}
