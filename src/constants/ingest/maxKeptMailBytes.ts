/**
 * Most attachment bytes kept from one unreadable mail. Report files are far
 * smaller; anyone can write to a report address, so a larger mail stays only
 * in its mailbox.
 */
export const MAX_KEPT_MAIL_BYTES = 2 * 1024 * 1024
