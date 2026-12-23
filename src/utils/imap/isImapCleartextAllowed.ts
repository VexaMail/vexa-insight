/**
 * Reads VEXA_IMAP_ALLOW_CLEARTEXT. Default is disabled: outside port 993 the
 * server must offer STARTTLS, otherwise the mailbox password would travel
 * unencrypted whenever something on the path removes that offer.
 *
 * Reads `process.env` directly for the same reason as `isImapDebugEnabled`.
 */
export function isImapCleartextAllowed(): boolean {
  const normalized = process.env.VEXA_IMAP_ALLOW_CLEARTEXT?.trim().toLowerCase()
  return (
    normalized === 'true' ||
    normalized === '1' ||
    normalized === 'yes' ||
    normalized === 'on'
  )
}
